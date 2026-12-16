// BUILD=/tmp/pre-bounds.html OUT=/tmp/bounds-before node tools/overlay-chart.mjs --baseline
// OUT=results/overlay-chart node tools/overlay-chart.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
const names=['PETREL','KELDA','SKELD','TERN','ROYAL VIKING STAR','FJORD','BERGEN','PUFFIN']
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/overlay-chart'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Visible public name ink rectangles including the canvas stroke, projected into CSS pixels. DOM panel rectangles include pointer-transparent messages. No simulation data or private positions.',
  runs:[],overlaps:[],errors:[]}

function observe(names){
  const bounds=Element.prototype.getBoundingClientRect
  window.deskReads=0
  Element.prototype.getBoundingClientRect=function(){
    if(this.id==='patrolDesk')window.deskReads++
    return bounds.call(this)
  }
  const proto=CanvasRenderingContext2D.prototype
  const {setTransform,strokeText}=proto
  proto.setTransform=function(...args){
    if(this.canvas.id==='map')window.captions=[]
    return setTransform.apply(this,args)
  }
  proto.strokeText=function(text,x,y,...args){
    if(this.canvas.id==='map'){
      const name=names.find(n=>text===n||text.startsWith(n+' '))
      if(name){
        const m=this.measureText(text),pad=this.lineWidth/2,t=this.getTransform()
        const a=t.transformPoint({x:x-m.actualBoundingBoxLeft-pad,y:y-m.actualBoundingBoxAscent-pad})
        const b=t.transformPoint({x:x+m.actualBoundingBoxRight+pad,y:y+m.actualBoundingBoxDescent+pad})
        window.captions.push({name,text,left:a.x,top:a.y,right:b.x,bottom:b.y})
      }
    }
    return strokeText.call(this,text,x,y,...args)
  }
}

function measure(){
  const map=document.querySelector('#map'),rect=map.getBoundingClientRect()
  const X=x=>rect.left+map.clientLeft+x*map.clientWidth/map.width
  const Y=y=>rect.top+map.clientTop+y*map.clientHeight/map.height
  const panels=[]
  for(const selector of ['#patrolDesk','#patrolTaskNow','#helm','#top .timer','#top .stations','#hint','#clearance','#crewCall','#chartReading','#wakeRun','#wakeResult']){
    const el=document.querySelector(selector)
    if(!el?.checkVisibility({visibilityProperty:true,opacityProperty:true}))continue
    const {left,right,top,bottom,width,height}=el.getBoundingClientRect()
    if(width&&height)panels.push({selector,left,right,top,bottom})
  }
  const labels=window.captions.map(box=>{
    const left=X(box.left),right=X(box.right),top=Y(box.top),bottom=Y(box.bottom)
    const x=(left+right)/2,y=(top+bottom)/2
    const blocked=panels.filter(p=>left<p.right&&right>p.left&&top<p.bottom&&bottom>p.top).map(p=>p.selector)
    return {name:box.name,text:box.text,left,right,top,bottom,x,y,blocked,hit:document.elementFromPoint(x,y)===map}
  })
  return {width:innerWidth,panels,labels}
}

try{
  for(const dpr of [1,2])for(const scale of [100,120]){
    const id=dpr+'x-'+scale,run={id,dpr,scale}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:dpr,storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:fixture}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.addInitScript(observe,[...names,'SABLE'])
    async function unchanged(){
      const controls=await p.evaluate(key=>({
        clock:document.querySelector('#clock').innerText.split(' ')[0],
        paused:!!document.querySelector('[data-act=pause].active'),
        rate:document.querySelector('[data-rate].active').dataset.rate,
        orders:['heading','speed','depth'].map(k=>Number(document.getElementById(k).value)),
        save:localStorage.getItem(key)
      }),key)
      assert.deepEqual(controls,{clock:'03:24',paused:true,rate:'1',orders:[36,0,38],save:fixture})
    }
    async function capture(stage,open){
      await p.mouse.move(1,1)
      await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
      const state=run[stage]=await p.evaluate(measure)
      assert.equal(state.panels.some(b=>b.selector==='#patrolDesk'),open)
      const expected=[...names,'SABLE'].filter(n=>n!=='SKELD'||!['resized','closed'].includes(stage))
      assert.deepEqual(state.labels.map(l=>l.name).sort(),expected.sort(),stage)
      for(const {name,blocked} of state.labels)if(blocked.length)report.overlaps.push({id,stage,name,blocked})
      await p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:88,scale:'css'})
      await unchanged()
      return state.labels
    }
    await p.goto(url)
    await p.click('[data-act=settings]:visible')
    await p.selectOption('#scale',String(scale))
    await p.keyboard.press('Escape')
    await p.click('[data-act=continueBattle]')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
    const initial=await capture('start',false)
    assert.deepEqual(names.filter(n=>!initial.some(l=>l.name===n)),[])
    // Same real drag in each configuration. Puffin's caption now straddles
    // the future left edge of Stations, while its marker remains outside.
    await p.mouse.move(520,390)
    await p.mouse.down()
    await p.mouse.move(785,390,{steps:3})
    await p.mouse.up()
    const before=await capture('panned',false)
    await p.click('#stationsToggle')
    const after=await capture('open',true)
    run.idleReads=await p.evaluate(async()=>{
      const start=window.deskReads
      for(let i=0;i<10;i++)await new Promise(requestAnimationFrame)
      return window.deskReads-start
    })
    assert.equal(run.idleReads,0)
    const moved=after.filter(a=>before.some(b=>a.name===b.name&&Math.hypot(a.x-b.x,a.y-b.y)>1))
    run.moved=moved.map(l=>l.name)
    const target=moved.find(l=>['PUFFIN','BERGEN','FJORD'].includes(l.name)&&!l.blocked.length&&l.hit)
    if(target){
      await p.mouse.click(target.x,target.y)
      await p.waitForSelector('#convoySheet:visible',{timeout:5000})
      run.clicked=target.name
      run.inspection=await p.innerText('#memberReport')
      assert.ok(run.inspection.toUpperCase().startsWith(target.name+' ·'),run.inspection)
      await unchanged()
      await p.screenshot({path:out+'/'+id+'-inspection.jpg',quality:88,scale:'css'})
      await p.click('#convoySheet [data-act=close]')
      if(!await p.isVisible('#patrolDesk'))await p.click('#stationsToggle')
    }
    await p.setViewportSize({width:1152,height:720})
    await capture('resized',true)
    await p.keyboard.press('Escape')
    const closed=await capture('closed',false)
    // Width-only resize keeps these marks at the same height. Their
    // captions should return from the detour to the original row.
    for(const name of ['PETREL','TERN']){
      const row=list=>list.find(l=>l.name===name).y
      assert.ok(Math.abs(row(closed)-row(before))<2,name+' stayed displaced')
    }
    console.log(id,run.moved,run.clicked,report.overlaps.filter(r=>r.id===id).map(r=>r.stage+' '+r.name))
    if(!baseline&&id==='1x-100'){
      await p.click('[data-act=pause]')
      await p.click('#stationsToggle')
      await p.waitForSelector('#patrolDesk:visible')
      await p.waitForFunction(()=>document.querySelector('#clock').innerText!=='03:24')
      run.active=await p.evaluate(async()=>{
        const tick=()=>new Promise(requestAnimationFrame)
        const clock=()=>document.querySelector('#clock').innerText
        for(let i=0;i<5;i++)await tick()
        const start=clock(),reads=window.deskReads,until=performance.now()+3200
        let frames=0
        while(performance.now()<until){await tick();frames++}
        return {frames,start,end:clock(),reads:window.deskReads-reads,open:!document.querySelector('#patrolDesk').hidden}
      })
      assert.ok(run.active.open&&run.active.start!==run.active.end)
      assert.equal(run.active.reads,0)
    }
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  if(baseline)assert.ok(report.overlaps.some(r=>r.stage==='open'&&r.blocked.includes('#patrolDesk')))
  else{
    assert.deepEqual(report.overlaps,[])
    assert.ok(report.runs.every(r=>r.clicked==='PUFFIN'),'No relocated civilian caption inspected')
  }
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
