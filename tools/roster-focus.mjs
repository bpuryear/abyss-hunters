// BUILD=/tmp/roster-before.html OUT=/tmp/roster-old node tools/roster-focus.mjs --baseline
// OUT=results/roster-focus node tools/roster-focus.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const fixture='[103,7,246,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],2225375102]'
const grouped=process.argv.includes('--group')
const contacts=process.argv.includes('--contacts')
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/roster-focus'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={grouped,contacts,baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Live 1× roster expiry. Compare focused DOM nodes by identity across 04:12.'+
    (grouped&&!baseline?' Follow the Skeld group at 32× through the final expiry.':''),
  runs:[],losses:[],errors:[]}

try{
  const cases=grouped?[['PETREL',1280,100,1],['SKELD',1152,120,2]]:
    contacts?[['TRAFFIC',1152,120,1],['PETREL',1152,120,1]]:
    [['PETREL',1280,100,1],['KELDA',1152,120,2]]
  for(const [target,width,scale,dpr] of cases){
    const run={target,width,scale,dpr}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height:720},deviceScaleFactor:dpr,storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:fixture}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=k=>p.keyboard.press(k)
    const check=(ok,stage)=>{if(!ok)report.losses.push({target,stage})}
    let original
    async function capture(stage,expected,rate='1'){
      const s=run[stage]=await p.evaluate(original=>{
        const q=sel=>document.querySelector(sel),f=document.activeElement,desk=q('#patrolDesk')
        const style=getComputedStyle(f),{x,y,width,height}=f.getBoundingClientRect()
        const margin=parseFloat(style.outlineWidth)+parseFloat(style.outlineOffset)
        const clip=(f.closest('#deskBody')&&getComputedStyle(q('#deskBody')).overflowY==='auto'?q('#deskBody'):desk).getBoundingClientRect()
        const name=el=>el.querySelector('strong').innerText.toUpperCase().replace(/^◆\s*/,'')
        return {clock:q('#clock').innerText.split(' ')[0],desk:desk.hidden?null:desk.dataset.page,
          title:desk.hidden?null:q('#deskTitle').textContent,
          focus:f.matches('[data-unit]')?name(f):f.id||f.tagName,
          rows:[...document.querySelectorAll('#unitList [data-unit]:not([hidden])')].map(name),
          inside:desk.hidden||x-margin>=clip.left&&x+width+margin<=clip.right&&y-margin>=clip.top&&y+height+margin<=clip.bottom,
          actions:[...document.querySelectorAll('#deskBody button:enabled')].filter(el=>el.checkVisibility()).map(el=>el.innerText),
          originalConnected:original.isConnected,same:f===original,
          ring:f.matches(':focus-visible')&&(parseFloat(style.outlineWidth)>0||style.boxShadow!=='none'),
          visible:f.contains(document.elementFromPoint(x+width/2,y+height/2)),
          controls:{rate:q('[data-rate].active').dataset.rate,paused:!!q('[data-act=pause].active'),
            orders:['heading','speed','depth'].map(k=>+q('#'+k).value),modal:!!q('dialog[open]')}}
      },original)
      await p.screenshot({path:out+'/'+target+'-'+stage+'.jpg',quality:88,scale:'css'})
      assert.equal(await p.evaluate(key=>localStorage.getItem(key),key),fixture)
      assert.deepEqual(s.controls,{rate,paused:false,orders:[36,0,38],modal:false})
      assert.equal(s.desk,stage==='returned'||stage==='closed'?null:contacts?'Contacts':'Names')
      check(s.focus===expected&&s.ring&&s.visible&&s.inside,stage+' expected '+expected+', saw '+s.focus)
      console.log(target,stage,s.clock,s.focus,s.ring,s.rows)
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
    assert.match(await p.innerText('#clock'),/^04:06/)
    await p.click('[data-act=pause].active')
    await p.mouse.move(1,1)
    if(contacts){
      await p.locator('#stationsToggle').press('Enter')
      await p.getByRole('button',{name:'Contacts',exact:true}).press('Enter')
      run.tabs=[]
      for(let i=0;i<30;i++){
        await press('Tab')
        const label=await p.evaluate(()=>document.activeElement.innerText.split('\n')[0].replace(/^◆\s*/,'').toUpperCase())
        run.tabs.push(label)
        if(label===target)break
      }
    }else{
      await p.focus('[data-act=rate]:visible')
      await press('Tab')
      assert.equal(await p.evaluate(()=>document.activeElement.id),'map')
      if(grouped){
        // Keep real game positions. A short window brings the two public
        // markers together before the next zoom step switches to overview.
        await p.setViewportSize({width,height:280})
        for(let i=0;i<3;i++)await press('Minus')
        await p.waitForFunction(()=>document.querySelector('#map').clientHeight===280)
        await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
        await press('Enter')
        run.shortcut=await p.evaluate(()=>document.activeElement.textContent)
        assert.match(run.shortcut,/2 names · Petrel, Skeld/i)
        await p.setViewportSize({width,height:720})
        run.wrap=await p.locator('#deskBody > button:not([data-report])').evaluateAll(rows=>rows.map(row=>{
          const text=document.createRange()
          text.selectNodeContents(row)
          const ink=text.getBoundingClientRect(),box=row.getBoundingClientRect()
          return {label:row.textContent,top:ink.top-box.top,bottom:box.bottom-ink.bottom}
        }))
        assert.equal(run.wrap.length,2)
        check(run.wrap.every(r=>r.top>=0&&r.bottom>=0),'shortcut text within button')
        await p.screenshot({path:out+'/'+target+'-wrap.jpg',quality:88,scale:'css'})
      }
      await press('Enter')
      if(target==='SKELD'||target==='KELDA')await press('ArrowDown')
    }
    original=await p.evaluateHandle(()=>document.activeElement)
    const before=await capture('before',target)
    if(grouped)assert.deepEqual(before.rows,['PETREL','SKELD'])
    assert.ok(before.clock<'04:12'&&before.focus===target&&before.rows.includes('PETREL'))
    await p.waitForFunction(()=>document.querySelector('#clock').innerText.startsWith('04:12'))
    const after=await capture('expired',target==='PETREL'?'deskClose':target)
    assert.equal(after.clock,'04:12')
    if(grouped){
      assert.equal(before.title,baseline?'Overlapping names':'2 names from chart')
      check(after.title==='1 name left','group heading after expiry')
    }
    assert.deepEqual(after.rows,before.rows.filter(name=>name!=='PETREL'))
    check(target==='PETREL'?!after.originalConnected:after.same&&after.originalConnected,'button identity')
    if(!contacts){
      await press('ArrowDown')
      await capture('next',grouped?'SKELD':target==='PETREL'?'KELDA':'SKELD')
    }
    const finalExpiry=grouped&&!baseline&&target==='SKELD'
    if(finalExpiry){
      // The 03:24 report is the last one in this group. A compressed frame
      // may cross 06:24 without ever displaying that exact second.
      for(let i=0;i<5;i++)await press('t')
      await p.waitForFunction(()=>document.querySelector('#clock').innerText.slice(0,5)>='06:24')
      const empty=await capture('empty','deskClose','32')
      assert.equal(empty.title,'No names left')
      assert.deepEqual(empty.rows,[])
      assert.deepEqual(empty.actions,[])
      assert.ok(!empty.originalConnected)
    }
    await press('Escape')
    const returned=await capture('returned',contacts?'stationsToggle':'map',finalExpiry?'32':'1')
    if(finalExpiry){
      assert.deepEqual(returned.rows,['TRAFFIC'])
      await press('Enter')
      const first=await p.locator('#deskBody button:visible').first().evaluate(el=>el.matches('[data-unit]')?'TRAFFIC':'BUTTON')
      const full=await capture('reopened',first,'32')
      assert.ok(await p.locator('#deskBody button:visible').first().evaluate(el=>el===document.activeElement))
      assert.equal(full.title,'Chart names')
      assert.deepEqual(full.rows,['TRAFFIC'])
      assert.equal(await p.locator('#deskBody [data-report]:visible').count(),3)
      assert.ok(full.actions.every(label=>!/Petrel|Skeld|Kelda|Tern/i.test(label)))
      await press('Escape')
      await capture('closed','map','32')
    }else if(grouped)assert.deepEqual(returned.rows,['KELDA','SKELD','TERN','TRAFFIC'])
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=report.losses.length===0
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
