// BUILD=/tmp/names-before.html OUT=/tmp/names-old node tools/chart-names.mjs --baseline
// OUT=results/chart-names node tools/chart-names.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
const names=['PETREL','KELDA','SKELD','TERN','ROYAL VIKING STAR','FJORD','BERGEN','PUFFIN']
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/chart-names'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Public chart captions and focused Names buttons from keyboard input.',
  runs:[],losses:[],errors:[]}

function observe(names){
  const proto=CanvasRenderingContext2D.prototype
  const {setTransform,strokeText}=proto
  proto.setTransform=function(...args){
    if(this.canvas.id==='map')window.captions=[]
    return setTransform.apply(this,args)
  }
  proto.strokeText=function(text,...args){
    if(this.canvas.id==='map'){
      const name=names.find(n=>text===n||text.startsWith(n+' '))
      if(name)window.captions.push({name,text})
    }
    return strokeText.call(this,text,...args)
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
        const labels=q('#game').classList.contains('exterior')?[]:window.captions
        return {labels,ranges:labels.filter(l=>/\d+\.\d+ km\b/.test(l.text)).map(l=>l.name),
          focus:f.id||f.dataset.act||f.tagName,ring:f.matches(':focus-visible'),
          desk:desk.hidden?null:desk.dataset.page,report:q('#memberReport')?.innerText.split(' · ')[0],
          rows:desk.hidden?[]:[...document.querySelectorAll(rows)].map(el=>({
            name:el.innerText.toUpperCase().split('\n')[0],type:el.dataset.unit?'unit':'report',focused:f===el})),
          controls:{clock:q('#clock').innerText.split(' ')[0],rate:q('[data-rate].active').dataset.rate,
            paused:!!q('[data-act=pause].active'),orders:['heading','speed','depth'].map(k=>+q('#'+k).value),
            modal:!!q('dialog[open]')}}
      },rows)
      await p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:88,scale:'css'})
      assert.deepEqual(s.controls,{clock:'03:24',rate:'1',paused:true,orders:[36,0,38],modal:stage==='puffin'},stage)
      return s
    }
    async function chart(stage,selected){
      const s=await capture(stage)
      assert.ok(s.focus==='map'&&s.ring&&!s.desk,stage+' chart focus')
      assert.deepEqual(s.labels.map(l=>l.name).sort(),[...names].sort(),stage)
      assert.deepEqual(s.ranges,selected?[selected]:[],stage)
      return s.labels.map(l=>l.text).sort()
    }
    async function focused(){
      return p.evaluate(rows=>{
        const f=document.activeElement,{x,y,width,height}=f.getBoundingClientRect()
        return {index:[...document.querySelectorAll(rows)].indexOf(f),ring:f.matches(':focus-visible'),
          visible:f.contains(document.elementFromPoint(x+width/2,y+height/2))}
      },rows)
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
    await chart('start')
    await press('Enter')
    const opened=await capture('names')
    if(opened.desk!=='Names'){
      report.losses.push({width,reason:'Enter did not open Names',focus:opened.focus})
      await p.close()
      continue
    }
    const list=opened.rows,n=list.length
    console.log(width,list)
    assert.equal(list.filter(r=>r.type==='unit').length,5)
    assert.equal(list.filter(r=>r.type==='report').length,3)
    const index=re=>list.findIndex(r=>re.test(r.name))
    const petrel=index(/PETREL/),traffic=index(/TRAFFIC|ROYAL VIKING STAR/),puffin=index(/PUFFIN/)
    for(const i of [petrel,traffic,puffin])assert.ok(i>=0)
    const first=(await focused()).index
    assert.ok(first>=0)
    run.cycle=[]
    for(let i=1;i<=n;i++){
      await press('ArrowDown')
      const f=await focused()
      run.cycle.push(f)
      if(f.index===traffic){
        run.trafficSpan=await p.evaluate(()=>{
          const el=document.activeElement.querySelector("span"),range=document.createRange()
          range.selectNodeContents(el)
          const {left,right,top,bottom}=range.getBoundingClientRect()
          return {text:el.innerText,visible:el.checkVisibility()&&el.scrollWidth<=el.clientWidth&&
            [left+1,right-1].every(x=>el.contains(document.elementFromPoint(x,(top+bottom)/2)))}
        })
        assert.match(run.trafficSpan.text,/Royal Viking Star/i)
        assert.ok(run.trafficSpan.visible)
      }
      assert.deepEqual(f,{index:(first+i)%n,ring:true,visible:true})
    }
    async function choose(i){
      const start=(await focused()).index
      assert.ok(start>=0)
      for(let j=0;j<(i-start+n)%n;j++)await press('ArrowDown')
      assert.equal((await focused()).index,i)
      await press('Enter')
    }
    await choose(petrel)
    const chosen=await chart('petrel','PETREL')
    await press('Enter')
    assert.ok((await capture('reopen')).rows[petrel].focused)
    await press('ArrowDown')
    await press('Escape')
    assert.deepEqual(await chart('cancel','PETREL'),chosen)
    await press('Enter')
    await choose(traffic)
    const selected=await chart('traffic','ROYAL VIKING STAR')
    await press('Enter')
    await press('ArrowUp')
    await press('v')
    await p.waitForSelector('#game.exterior #sea:visible')
    await capture('exterior')
    await press('v')
    await p.waitForSelector('#game:not(.exterior) #map:visible')
    assert.deepEqual(await chart('back','ROYAL VIKING STAR'),selected)
    await press('Enter')
    assert.equal((await focused()).index,traffic)
    await choose(puffin)
    await p.waitForSelector('#convoySheet:visible')
    assert.match((await capture('puffin')).report,/Puffin/i)
    await press('Escape')
    await p.waitForSelector('#panel',{state:'hidden'})
    assert.deepEqual(await chart('returned','ROYAL VIKING STAR'),selected)
    // A pointer pressed on open water before the keyboard handoff must
    // never turn into a helm click after the player cancels the list.
    await p.mouse.move(410,390)
    await p.mouse.down()
    await p.keyboard.down('Enter')
    await p.keyboard.down('Enter')
    await p.keyboard.up('Enter')
    assert.equal((await focused()).index,traffic)
    await press('Escape')
    await p.mouse.up()
    assert.deepEqual(await chart('released','ROYAL VIKING STAR'),selected)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=report.losses.length===0
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
