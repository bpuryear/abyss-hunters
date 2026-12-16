// BUILD=/tmp/ruler-before.html OUT=/tmp/ruler-old node tools/ruler-keys.mjs --baseline
// OUT=results/ruler-keys node tools/ruler-keys.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/ruler-keys'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Observe Sable’s drawn 15 px ring and ruler marks. Compare Enter, Right, Enter against two pointer clicks 80 px apart. Positions are CSS pixels relative to the map, not backing pixels.',
  runs:[],errors:[],losses:[]}

// Observe the public chart drawing commands without reading the simulation.
function observe(){
  const proto=CanvasRenderingContext2D.prototype
  const {setTransform,arc,fillText}=proto
  proto.setTransform=function(...args){
    if(this.canvas.id==='map')window.chartInk={rings:[],marks:{},labels:[]}
    return setTransform.apply(this,args)
  }
  proto.arc=function(x,y,r,start,end,...args){
    if(this.canvas.id==='map'&&r===15&&end-start>=Math.PI*2){
      const t=this.getTransform().transformPoint({x,y})
      window.chartInk.rings.push([t.x,t.y])
    }
    return arc.call(this,x,y,r,start,end,...args)
  }
  proto.fillText=function(text,...args){
    if(this.canvas.id==="map"&&this.fillStyle==="#dfc5ff"&&/^[AB]$/.test(text)){
      const {x,y}=this.getTransform().transformPoint({x:args[0],y:args[1]})
      window.chartInk.marks[text]=[x,y]
    }
    if(this.canvas.id==='map'&&/^(?:[\d.]+) (?:km|m) wide$/.test(text))window.chartInk.width=text
    if(this.canvas.id==='map'&&this.fillStyle==='#dfc5ff')window.chartInk.labels.push(text)
    return fillText.call(this,text,...args)
  }
}

try{
  for(const [width,scale,dpr] of [[1280,100,1],[1152,120,2]]){
    const run={width,scale,dpr,stages:{}}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height:720},deviceScaleFactor:dpr,storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:fixture}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.addInitScript(observe)
    const press=k=>p.keyboard.press(k)
    const check=(ok,msg)=>{if(!ok)report.losses.push(width+' '+msg)}
    const chart=()=>p.waitForSelector('#game.patrolShell:not(.exterior) #map:visible')
    const act=name=>p.locator('[data-act='+name+']:visible')
    async function tools(){
      await p.locator('#stationsToggle').press('Enter')
      await p.getByRole('button',{name:'Chart tools',exact:true}).press('Enter')
    }
    async function begin(){
      await tools()
      await act('measure').press('Enter')
    }
    async function read(name,snap=true){
      await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
      const s=run.stages[name]=await p.evaluate(()=>{
        const q=sel=>document.querySelector(sel),map=q('#map'),ink=window.chartInk,f=document.activeElement
        const pos=([x,y])=>[x*map.clientWidth/map.width,y*map.clientHeight/map.height]
        return {focus:f.id||f.dataset.act||f.tagName,ring:f.matches(':focus-visible'),
          labels:ink.labels,description:map.getAttribute('aria-description'),
          length:q('#measureLength').textContent,active:q('[data-act=measure]').getAttribute('aria-pressed')==='true',
          clear:!q('[data-act=clearMeasure]').hidden,desk:!q('#patrolDesk').hidden,
          center:[map.clientWidth/2,map.clientHeight/2],sable:pos(ink.rings[0]),width:ink.width,
          marks:Object.fromEntries(Object.entries(ink.marks).map(([k,v])=>[k,pos(v)])),
          controls:{clock:q('#clock').innerText.split(' ')[0],rate:q('[data-rate].active').dataset.rate,
            paused:!!q('[data-act=pause].active'),orders:['heading','speed','depth'].map(id=>+q('#'+id).value),
            modal:!!q('dialog[open]')}}
      })
      if(snap)await p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:88,scale:'css'})
      assert.deepEqual(s.controls,{clock:'03:24',rate:'1',paused:true,orders:[36,0,38],modal:false},name)
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),fixture)
      return s
    }
    const near=([x,y]=[],[a,b])=>Math.hypot(x-a,y-b)<.5
    await p.goto(url)
    await act('settings').click()
    await p.selectOption('#scale',String(scale))
    await press('Escape')
    await act('continueBattle').click()
    await chart()
    await p.mouse.move(1,1)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
    await begin()
    const start=await read('start')
    const [x,y]=start.center
    assert.ok(start.active&&!start.desk)
    check(start.focus==='map'&&start.ring,'Measure did not focus map')
    await press('Enter')
    const first=await read('first')
    check(first.active&&!first.desk&&near(first.marks.A,start.center),'Enter did not place A')
    await press('ArrowRight')
    const preview=await read('preview')
    check(near(preview.sable,[start.sable[0]-80,start.sable[1]])&&preview.width===start.width,'Right pan')
    check(near(preview.marks.A,[x-80,y])&&near(preview.marks.B,start.center)&&parseFloat(preview.length)>0,'No distance preview')
    if(!baseline){
      await press('Shift+ArrowLeft')
      const fine=await read('fine',false)
      assert.ok(near(fine.marks.A,[x-72,y])&&fine.length!==preview.length)
      await press('Shift+ArrowRight')
      const box=await p.locator('#map').boundingBox()
      await p.mouse.move(box.x+x+120,box.y+y)
      assert.notEqual((await read('mousePreview',false)).length,preview.length)
    }
    await p.keyboard.down('Enter')
    await p.keyboard.down('Enter')
    await p.keyboard.up('Enter')
    const fixed=await read('fixed')
    check(fixed.active&&near(fixed.marks.B,start.center)&&fixed.length===preview.length,'Enter did not place B')
    await press('Escape')
    const done=await read('done')
    check(!done.active&&done.clear&&done.length===fixed.length&&parseFloat(done.length)>0,'No completed line after Escape')
    for(const s of [preview,fixed,done]){
      check(s.labels.some(l=>l.startsWith('3.35 km'))&&s.description.includes('3.35 km'),'Missing chart distance')
    }
    for(const [name,s] of Object.entries(run.stages)){
      if(name==='mousePreview')continue
      if(name!=='start')check(!s.desk&&s.focus==='map'&&s.ring,name+' map focus')
    }
    if(done.desk)await press('Escape')
    if(done.clear){
      await begin()
      await press('Enter')
      const draft=await read('replacement',false)
      assert.ok(draft.focus==='map'&&draft.active&&near(draft.marks.A,draft.center)&&!draft.marks.B)
      await press('Escape')
      const restored=await read('cancel')
      assert.ok(!restored.active&&restored.clear&&restored.length===done.length&&restored.focus==='map')
      await begin()
      await press('Enter')
      await press('Shift+ArrowDown')
      await p.locator('#stationsToggle').press('Enter')
      await press('Escape')
      const left=await read('deskClosed',false)
      assert.ok(!left.desk&&left.active&&left.marks.A&&left.focus==='stationsToggle')
      for(let i=0;i<10;i++){
        await press('Tab')
        if(await p.evaluate(()=>document.activeElement.id==='map'))break
      }
      const resumed=await read('resumed',false)
      assert.ok(resumed.focus==='map'&&resumed.active&&resumed.length==='335 m')
      await press('v')
      await p.waitForSelector('#game.exterior #sea:visible')
      await press('v')
      await chart()
      const back=await read('back',false)
      assert.ok(!back.active&&back.clear&&back.length===done.length&&back.focus==='map')
      await tools()
      await act('clearMeasure').press('Enter')
      const clear=await read('clear')
      assert.ok(!clear.active&&!clear.clear&&!clear.length)
      assert.ok(!clear.desk&&clear.focus==='map'&&clear.ring)
    }
    await tools()
    await act('measure').click()
    const box=await p.locator('#map').boundingBox()
    await p.mouse.click(box.x+x-80,box.y+y)
    await p.mouse.click(box.x+x,box.y+y)
    await press('Escape')
    const pointer=await read('pointer')
    assert.ok(!pointer.active&&pointer.clear&&parseFloat(pointer.length)>0&&pointer.width===start.width)
    check(pointer.length===done.length,'Pointer and keyboard distances differ')
    console.log(width,{keyboard:done.length,pointer:pointer.length})
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=!report.losses.length
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
