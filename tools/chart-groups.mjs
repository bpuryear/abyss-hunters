// BUILD=/tmp/groups-before.html OUT=/tmp/groups-old node tools/chart-groups.mjs --baseline
// OUT=results/chart-groups node tools/chart-groups.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
const names=['PETREL','KELDA','SKELD','TERN','ROYAL VIKING STAR','FJORD','BERGEN','PUFFIN']
const status=process.argv.includes('--status')
const resize=process.argv.includes('--resize')
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/chart-groups'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,resize,status,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:status?'Three automated trials per view from Escape in Watch to visible Fjord status, including browser input and frame waits. Screenshots only on warmup.':
    resize?'Hold the keyboard selection across 720 → 900 → 720, then reopen against current markers.':
    'Click and drag the measured center of the grouped caption ink in CSS pixels. Inspect only visible Names rows.',
  runs:[],losses:[],errors:[]}

function observe(names){
  const proto=CanvasRenderingContext2D.prototype
  const {setTransform,fillText}=proto
  proto.setTransform=function(...args){
    if(this.canvas.id==='map')window.captions=[]
    return setTransform.apply(this,args)
  }
  proto.fillText=function(text,x,y,...args){
    if(this.canvas.id==='map'){
      const name=names.find(n=>text===n||text.startsWith(n+' '))
      if(/^2 names\b/i.test(text)){
        const m=this.measureText(text)
        const center=this.getTransform().transformPoint({
          x:x+(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2,
          y:y+(m.actualBoundingBoxDescent-m.actualBoundingBoxAscent)/2
        })
        const map=this.canvas,rect=map.getBoundingClientRect()
        window.captions.push({name:'group',text,
          x:rect.left+map.clientLeft+center.x*map.clientWidth/map.width,
          y:rect.top+map.clientTop+center.y*map.clientHeight/map.height})
      }else if(name)window.captions.push({name,text})
    }
    return fillText.call(this,text,x,y,...args)
  }
}

async function recoverStatus(p,run,press){
  const {width}=run
  const shot=name=>p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:90,scale:'css'})
  const frame=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  for(const grouped of [false,true]){
    const stage=grouped?'grouped':'separate'
    const result=run[stage]={ms:[],inputs:[]}
    if(grouped){
      await press('Minus')
      await press('Minus')
      await frame()
    }
    for(let i=0;i<=3;i++){
      await press('k')
      await p.waitForSelector('#panel[open] #watchHistory')
      await frame()
      if(!i)await shot(stage+'-watch')
      const start=performance.now()
      await press('Escape')
      await p.waitForSelector('#panel',{state:'hidden'})
      await frame()
      const captions=await p.evaluate(()=>window.captions)
      if(!i){
        result.chart=captions.map(l=>l.text)
        await shot(stage+'-return')
      }
      if(!grouped){
        assert.ok(captions.some(l=>l.text==='FJORD · Solo'))
        result.answer='FJORD · Solo'
      }else{
        assert.ok(!captions.some(l=>l.text.includes('Solo')))
        const {x,y}=captions.find(l=>l.name==='group')
        await p.mouse.click(x,y)
        await frame()
        const report=p.locator('#patrolDesk [data-report]:visible').filter({hasText:'Fjord'})
        if(!i){
          result.list=await p.innerText('#patrolDesk')
          await shot(stage+'-names')
          result.inputs=['Click 2 names','Click Fjord · Report']
        }
        await report.click()
        await frame()
        const fjord=p.locator('#convoySheet [data-inspect]:visible').filter({hasText:'Fjord'})
        const answer=await fjord.innerText()
        assert.match(answer,/Fjord\s+Sailing independently/i)
        result.answer=answer
      }
      if(i)result.ms.push(Math.round(performance.now()-start))
      else if(grouped)await shot(stage+'-answer')
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),fixture)
      result.state=await p.evaluate(()=>({
        paused:!!document.querySelector('[data-act=pause].active'),
        clock:document.querySelector('#clock').innerText.split(' ')[0],
        orders:['heading','speed','depth'].map(id=>+document.getElementById(id).value)
      }))
      assert.deepEqual(result.state,{paused:true,clock:'03:24',orders:[36,0,38]})
      if(grouped){
        await press('Escape')
        await p.waitForSelector('#panel',{state:'hidden'})
      }
      await p.mouse.move(1,1)
    }
    result.median=[...result.ms].sort((a,b)=>a-b)[1]
    console.log(width,stage,result)
  }
}

try{
  for(const [width,scale,dpr] of [[1280,100,1],[1152,120,2]]){
    const run={width,scale,dpr}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height:720},deviceScaleFactor:dpr,storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:fixture}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.addInitScript(observe,names)
    const press=k=>p.keyboard.press(k)
    const rows='#patrolDesk[data-page=Names] :is(#unitList button[data-unit],button[data-report])'
    async function capture(stage){
      await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
      const s=run[stage]=await p.evaluate(rows=>{
        const q=sel=>document.querySelector(sel),desk=q('#patrolDesk'),f=document.activeElement
        const labels=window.captions
        return {labels,ranges:labels.filter(l=>/\d+\.\d+ km\b/.test(l.text)).map(l=>l.name),
          focus:f.id||f.dataset.act||f.tagName,ring:f.matches(':focus-visible'),
          title:desk.hidden?null:q('#deskTitle').innerText,
          shortcuts:[...desk.querySelectorAll('#deskBody > button:not([data-report])')].map(el=>el.innerText),
          desk:desk.hidden?null:desk.dataset.page,report:q('#memberReport')?.innerText.split(' · ')[0],
          rows:desk.hidden?[]:[...document.querySelectorAll(rows)].filter(el=>el.checkVisibility()).map(el=>({
            name:el.innerText.toUpperCase().split('\n')[0],type:el.dataset.unit?'unit':'report',focused:f===el})),
          controls:{clock:q('#clock').innerText.split(' ')[0],rate:q('[data-rate].active').dataset.rate,
            paused:!!q('[data-act=pause].active'),orders:['heading','speed','depth'].map(k=>+q('#'+k).value),
            modal:!!q('dialog[open]')}}
      },rows)
      await p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:88,scale:'css'})
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),fixture)
      const live=stage.startsWith('live')
      if(live)assert.ok(s.controls.clock>'03:24')
      assert.deepEqual(s.controls,{clock:live?s.controls.clock:'03:24',rate:'1',paused:!live,orders:[36,0,38],modal:stage==='fjord'},stage)
      return s
    }
    await p.goto(url)
    await p.click('[data-act=settings]:visible')
    await p.selectOption('#scale',String(scale))
    await press('Escape')
    await p.click('[data-act=continueBattle]')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
    await p.mouse.move(1,1)
    await p.focus('[data-act=rate]:visible')
    await press('Tab')
    if(status){
      await recoverStatus(p,run,press)
      await p.close()
      continue
    }
    const sorted=s=>s.labels.map(l=>l.name).sort()
    const group=s=>s.labels.find(l=>l.name==='group')
    const start=await capture('start')
    assert.equal(start.focus,'map')
    assert.deepEqual(sorted(start),[...names].sort())
    await press('Minus')
    await press('Minus')
    const zoom=await capture('zoom')
    console.log(width,zoom.labels.map(l=>l.text))
    if(!group(zoom)){
      report.losses.push({width,reason:'No 2 names caption after Minus twice'})
      await p.close()
      continue
    }
    const expected=[...names.filter(n=>!['ROYAL VIKING STAR','FJORD'].includes(n)),'group'].sort()
    assert.deepEqual(sorted(zoom),expected)
    const open=async(s,stage)=>{
      const {x,y}=group(s)
      await p.mouse.click(x,y)
      const menu=await capture(stage)
      assert.equal(menu.desk,'Names')
      assert.equal(menu.rows.length,2)
      assert.ok(menu.rows.some(r=>r.type==='unit'&&r.name.includes('TRAFFIC')))
      assert.ok(menu.rows.some(r=>r.type==='report'&&r.name.includes('FJORD')))
      assert.ok(menu.rows.some(r=>r.focused))
      return menu
    }
    const choose=async(menu,type)=>{
      if(!menu.rows.find(r=>r.focused&&r.type===type))await press('ArrowDown')
      assert.ok(await p.evaluate(type=>document.activeElement.matches('[data-'+type+']'),type))
      await press('Enter')
    }
    await open(zoom,'names')
    await press('Escape')
    const cancel=await capture('cancel')
    assert.ok(!cancel.desk&&cancel.focus==='map')
    assert.deepEqual(sorted(cancel),expected)
    await press('Enter')
    const all=await capture('shortcuts')
    assert.equal(all.rows.length,8)
    const shortcut=await p.evaluate(()=>document.activeElement.innerText)
    assert.match(shortcut,/2 names/)
    assert.match(shortcut,/Royal Viking Star/)
    assert.match(shortcut,/Fjord/)
    assert.ok(shortcut.indexOf('Royal Viking Star')<shortcut.indexOf('Fjord'))
    if(resize){
      // The next Enter must keep its meaning even when the chart changes.
      async function hold(height,stage){
        const original=await p.evaluateHandle(()=>document.activeElement)
        await p.setViewportSize({width,height})
        await p.waitForFunction(h=>document.querySelector('#map').clientHeight===h,height)
        const state=await capture(stage)
        assert.ok(await original.evaluate(el=>el===document.activeElement&&el.isConnected))
        assert.ok(state.ring)
        await original.dispose()
        return state
      }
      const expanded=await hold(900,'expanded')
      assert.ok(expanded.labels.some(l=>l.text==='FJORD · Solo'))
      assert.ok(expanded.labels.some(l=>l.name==='ROYAL VIKING STAR'))
      assert.deepEqual(expanded.shortcuts,[shortcut])
      await press('Enter')
      const pair=await capture('pair')
      if(pair.title!=='2 names from chart')report.losses.push({width,heading:pair.title})
      assert.deepEqual(pair.rows.map(r=>r.type),['unit','report'])
      assert.match(pair.rows[0].name,/TRAFFIC/)
      assert.match(pair.rows[1].name,/FJORD/)
      await press('Escape')
      await press('Enter')
      const rebuilt=await capture('separate')
      assert.deepEqual(rebuilt.shortcuts,[])
      assert.equal(rebuilt.rows.length,8)
      // Navigate directly to Fjord while separate. Shrinking the window
      // must not insert a new shortcut ahead of the player's selection.
      for(let i=0;i<rebuilt.rows.length;i++){
        if(await p.evaluate(()=>document.activeElement.dataset.report==='G1'))break
        await press('ArrowDown')
      }
      const reduced=await hold(720,'reduced')
      assert.ok(group(reduced))
      assert.deepEqual(reduced.shortcuts,[])
      assert.match(reduced.rows.find(row=>row.focused).name,/FJORD/)
      await press('Enter')
      await p.waitForSelector('#convoySheet:visible')
      assert.match((await capture('fjord')).report,/Fjord/i)
      await press('Escape')
      await p.waitForSelector('#panel',{state:'hidden'})
      await press('Enter')
      const restored=await capture('restored')
      assert.deepEqual(restored.shortcuts,[shortcut])
      assert.equal(restored.rows.length,8)
      await p.close()
      continue
    }
    await p.mouse.click(280,290)
    const closed=await capture('closed')
    assert.ok(!closed.desk&&closed.focus==='map')
    await press('Enter')
    await press('Enter')
    const subset=await capture('subset')
    assert.equal(subset.rows.length,2)
    await press('ArrowUp')
    assert.ok(await p.evaluate(()=>document.activeElement.matches('[data-report]')))
    await p.mouse.click(280,290)
    const dismissed=await capture('dismissed')
    assert.ok(!dismissed.desk&&dismissed.focus==='map')
    await choose(await open(dismissed,'reopen'),'unit')
    const selected=await capture('traffic')
    assert.ok(!selected.desk&&selected.focus==='map')
    assert.deepEqual(selected.ranges,['ROYAL VIKING STAR'])
    const distance=selected.labels.find(l=>l.name==='ROYAL VIKING STAR').text.match(/\d+\.\d+ km\b/)[0]
    await choose(await open(selected,'picked'),'report')
    await p.waitForSelector('#convoySheet:visible')
    assert.match((await capture('fjord')).report,/Fjord/i)
    await press('Escape')
    await p.waitForSelector('#panel',{state:'hidden'})
    const returned=await capture('returned')
    assert.ok(!returned.desk&&returned.focus==='map')
    assert.deepEqual(returned.ranges,selected.ranges)
    const {x,y}=group(returned)
    await p.mouse.move(x,y)
    await p.mouse.down()
    await p.mouse.move(x+32,y+12,{steps:4})
    await p.mouse.up()
    const drag=await capture('drag')
    assert.ok(!drag.desk&&drag.focus==='map')
    assert.deepEqual(drag.ranges,selected.ranges)
    assert.ok(Math.hypot(group(drag).x-x,group(drag).y-y)>5,'Drag did not pan')
    await press('Shift+Equal')
    await press('Shift+Equal')
    const back=await capture('back')
    assert.deepEqual(sorted(back),sorted(start))
    assert.deepEqual(back.ranges,['ROYAL VIKING STAR'])
    assert.ok(back.labels.find(l=>l.name==='ROYAL VIKING STAR').text.includes(distance))
    // While running, a leaked click could immediately change the heading.
    await press('Minus')
    await press('Minus')
    await press('Space')
    await p.waitForFunction(()=>!document.querySelector('#clock').innerText.startsWith('03:24'))
    const live=await capture('live')
    const point=group(live)
    await p.mouse.click(point.x,point.y)
    assert.equal((await capture('liveGroup')).rows.length,2)
    await p.mouse.click(280,290)
    const water=await capture('liveWater')
    assert.ok(!water.desk&&water.focus==='map')
    await press('Enter')
    assert.equal((await capture('liveAll')).rows.length,8)
    await p.mouse.click(280,290)
    const end=await capture('liveEnd')
    assert.ok(!end.desk&&end.focus==='map')
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=report.losses.length===0
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
