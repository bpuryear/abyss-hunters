// BUILD=/tmp/before-roomy.html OUT=/tmp/roomy-before node tools/roomy-chart.mjs --baseline
// OUT=results/roomy-chart node tools/roomy-chart.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
const names=['PETREL','KELDA','SKELD','TERN','ROYAL VIKING STAR','FJORD','BERGEN','PUFFIN']
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/roomy-chart'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),fixture,names,
  limits:'Paused 03:24 chart with seven other vessels and Skeld site. CSS pixel union of visible DOM panel rectangles over map including pointer-transparent elements. Counts gaps inside panels. Excludes symbols and HUD drawn on canvas. Center hits do not prove complete label legibility or player comprehension.',
  runs:[],errors:[],losses:[]}

function observe(names){
  const proto=CanvasRenderingContext2D.prototype
  const {setTransform,fillText}=proto
  proto.setTransform=function(...args){
    if(this.canvas.id==='map')window.chartMarks={labels:[],scale:[]}
    return setTransform.apply(this,args)
  }
  proto.fillText=function(text,x,y,...args){
    if(this.canvas.id==='map'){
      const name=names.find(n=>text===n||text.startsWith(n+' '))
      if(name){
        const m=this.measureText(text)
        const point=this.getTransform().transformPoint(new DOMPoint(
          x+(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2,
          y+(m.actualBoundingBoxDescent-m.actualBoundingBoxAscent)/2))
        window.chartMarks.labels.push({name,text,x:point.x,y:point.y})
      }
      if(/SYMBOLS ENLARGED|HULL SCALE|ACROSS/i.test(text))window.chartMarks.scale.push(text)
    }
    return fillText.call(this,text,x,y,...args)
  }
}

function geometry(){
  const map=document.querySelector('#map'),stage=document.querySelector('#stage')
  const rect=el=>el.getBoundingClientRect()
  const m=rect(map)
  const visible=el=>el.checkVisibility({opacityProperty:true,visibilityProperty:true})
  const panels=[]
  // Use panel rectangles, including non-interactive captions. Counting only
  // elementFromPoint hits would omit the translucent hint above the chart.
  for(const el of document.querySelectorAll('#stage > *, #game > *')){
    if(el===map||el===stage||el.tagName==='CANVAS'||!visible(el))continue
    const r=rect(el)
    const left=Math.max(r.left,m.left,0),right=Math.min(r.right,m.right,innerWidth)
    const top=Math.max(r.top,m.top,0),bottom=Math.min(r.bottom,m.bottom,innerHeight)
    if(left<right&&top<bottom)panels.push({id:el.id||el.tagName,left,right,top,bottom,
      pointer:getComputedStyle(el).pointerEvents})
  }
  // Sweep disjoint vertical slices and merge any intersecting y intervals.
  const edges=[...new Set(panels.flatMap(b=>[b.left,b.right]))].sort((a,b)=>a-b)
  let union=0
  for(let i=1;i<edges.length;i++){
    const l=edges[i-1],r=edges[i]
    let end=m.top
    for(const b of panels.filter(b=>b.left<r&&b.right>l).sort((a,b)=>a.top-b.top)){
      union+=(r-l)*Math.max(0,b.bottom-Math.max(end,b.top))
      end=Math.max(end,b.bottom)
    }
  }
  const labels=window.chartMarks.labels.map(({name,text,x,y})=>{
    x=m.left+map.clientLeft+x*map.clientWidth/map.width
    y=m.top+map.clientTop+y*map.clientHeight/map.height
    const covered=panels.filter(b=>x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom).map(b=>b.id)
    return {name,text,x,y,covered,hit:document.elementFromPoint(x,y)===map}
  })
  const controls=[]
  for(const el of document.querySelectorAll('#game :is(button,input,select):enabled')){
    if(!visible(el))continue
    const {x,y,width,height}=rect(el)
    if(!width||!height)continue
    const hit=document.elementFromPoint(x+width/2,y+height/2)
    controls.push({id:el.id||el.dataset.act||el.title||el.innerText,x,y,width,height,
      hit:el.contains(hit),blockedBy:el.contains(hit)?null:hit?.id||hit?.tagName||'outside viewport'})
  }
  const area=m.width*m.height
  return {stage:rect(stage).toJSON(),map:m.toJSON(),area,panels,union,uncovered:area-union,
    percent:100*union/area,labels,scale:window.chartMarks.scale,controls}
}

async function replay(width,scale){
  const viewport={width,height:720},id=width+'-'+scale
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:key,value:fixture}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(id+' '+e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(observe,[...names,'SABLE'])
  const press=k=>p.keyboard.press(k)
  const run={viewport,scale}
  report.runs.push(run)
  async function helm(){
    const result=await p.evaluate(()=>({
      clock:document.querySelector('#clock').innerText,paused:!!document.querySelector('[data-act=pause].active'),
      rate:document.querySelector('[data-rate].active')?.dataset.rate,
      orders:['heading','speed','depth'].map(id=>Number(document.getElementById(id).value))
    }))
    assert.deepEqual(result,{clock:'03:24 / 120:00',paused:true,rate:'1',orders:[36,0,38]},id)
    return result
  }
  async function measure(step){
    await p.waitForSelector('#game:not(.exterior) #map:visible')
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
    const state=run[step]=await p.evaluate(geometry)
    state.helm=await helm()
    if(step==='roomy'||step==='returned'){
      await p.screenshot({path:out+'/'+id+'-'+step+'.jpg',quality:88})
      const missing=[...names,'SABLE'].filter(n=>!state.labels.some(l=>l.name===n))
      const blocked=state.labels.filter(l=>!l.hit||l.covered.length).map(l=>l.name)
      const failed=state.controls.filter(c=>!c.hit).map(c=>c.id)
      if(missing.length||blocked.length||failed.length)report.losses.push({id,step,missing,blocked,failed})
      console.log(id,step,state.map.width,state.map.height,state.percent.toFixed(2),{missing,blocked,failed})
    }
    return state
  }
  await p.goto(url)
  await p.click('[data-act=settings]:visible')
  await p.selectOption('#scale',String(scale))
  await press('Escape')
  await p.click('[data-act=continueBattle]')
  await p.waitForSelector('[data-act=pause].active')
  await p.mouse.move(1,1)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
  const start=await measure('start')
  await press('o')
  await p.waitForSelector('#game.folded')
  await press('h')
  await p.waitForSelector('#game.folded #helm.compact')
  const roomy=await measure('roomy')
  assert.ok(roomy.area>start.area,id)
  if(!baseline&&width===1280)assert.ok(roomy.uncovered>=.75*width*viewport.height,id+" chart footprint")
  if(width===1280&&scale===100){
    await press('v')
    await p.waitForSelector('#game.exterior #sea:visible')
    await helm()
    const camera=()=>p.evaluate(()=>[document.querySelector('#watch').innerText,document.querySelector('#viewRibbon b')?.innerText])
    run.camera=await camera()
    assert.match(run.camera[0],/Sable/i)
    await press('k')
    await p.waitForSelector('#watchHistory:visible')
    assert.equal(await p.inputValue('#logClock'),'204')
    await helm()
    await press('Escape')
    await p.waitForSelector('#panel[open]',{state:'hidden'})
    await p.waitForSelector('#game.exterior #sea:visible')
    run.afterWatch=await camera()
    assert.deepEqual(run.afterWatch,run.camera)
    await press('v')
    await p.waitForSelector('#game.folded:not(.exterior) #helm.compact')
    const back=await measure('returned')
    assert.deepEqual(back.map,roomy.map)
    assert.deepEqual(back.scale,roomy.scale)
    assert.deepEqual(back.labels,roomy.labels)
  }
  await press('o')
  await press('h')
  await p.waitForSelector('#game:not(.folded) #helm:not(.compact)')
  const restored=await measure('restored')
  assert.deepEqual(restored.map,start.map)
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),fixture)
  await p.close()
}
try{
  for(const width of [1150,1151,1152,1280,1440,1920])for(const scale of [100,120])await replay(width,scale)
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
