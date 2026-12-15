// Matched 1x simulation samples in standalone Chromium. Not a wall-clock FPS test.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'../Abyss-0.194.0.html')
const out=process.env.OUT||'docs/evidence/core195/motion'
const viewport={width:1152,height:720}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),viewport,seed:1987,
  method:'1x game clock, Playwright synthetic seconds, default Sable follow. Camera distance from local origin and vertical FOV read from WebGL uniforms. Helm and clearance are whole-tick UI values. Exterior pose interpolates one tick behind. No FPS claim.',
  runs:[],errors:[]}
async function trial(region,name){
  const p=await browser.newPage({viewport})
  const run={region,name,frames:[]}
  report.runs.push(run)
  p.setDefaultTimeout(12000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  // Observe the game's own camera, including its vertical bob. Do not move it.
  await p.addInitScript(()=>{
    const proto=WebGL2RenderingContext.prototype,keys=new WeakMap()
    const get=proto.getUniformLocation,vec=proto.uniform3f,mat=proto.uniformMatrix4fv
    window.lens={}
    proto.getUniformLocation=function(program,key){
      const loc=get.call(this,program,key)
      if(loc)keys.set(loc,key)
      return loc
    }
    proto.uniform3f=function(loc,x,y,z){
      if(this.canvas.id==='sea'&&keys.get(loc)==='cameraPosition')lens.distanceM=+Math.hypot(x,y,z).toFixed(3)
      return vec.apply(this,arguments)
    }
    proto.uniformMatrix4fv=function(loc,transpose,data){
      if(this.canvas.id==='sea'&&keys.get(loc)==='projectionMatrix'&&data[11]===-1)lens.fov=+((360/Math.PI)*Math.atan(1/data[5])).toFixed(3)
      return mat.apply(this,arguments)
    }
  })
  const now=new Date('2026-01-01T00:00:00Z')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector){
    const r=await p.locator(selector+':visible').boundingBox()
    assert.ok(r,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(2,2)
    await tick(120)
  }
  await click('[data-act=planner]')
  await p.fill('#encounterNumber','1987')
  await click('#areaMap')
  await click('[data-area="'+region+'"]')
  await click('#sailArea')
  run.location=await p.innerText('#areaMap')
  await click('[data-act=launchPlan]')
  await p.waitForSelector('#sea:visible')
  await p.keyboard.press('Space')
  await tick(150)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  async function capture(label,sec,chart=false){
    const frame=await p.evaluate(()=>{
      const q=id=>document.querySelector(id),text=id=>q(id)?.textContent.trim()
      return {time:text('#clock'),rate:text('[data-act=rate]'),paused:!!q('[data-act=pause].active'),exterior:!!q('#game.exterior'),
        orders:['heading','speed','depth'].map(k=>+q('#'+k).value),actual:['heading','speed','depth'].map(k=>text('#'+k+'Val')),
        underKeel:text('#helmColumn span'),track:text('#groundTrack'),mode:text('#helmMode'),
        ...(q('#game.exterior')?{angle:text('#viewRibbon b'),...window.lens}:{})}
    })
    const file=name+'-'+label+'.jpg'
    const data=await p.screenshot({path:out+'/'+file,quality:65})
    run.frames.push({file,bytes:data.length,...frame})
    console.log(file,frame.time,frame.actual,frame.underKeel,frame.angle,frame.distanceM,frame.fov)
    assert.equal(frame.exterior,!chart)
    assert.equal(frame.rate,'1×')
    assert.equal(frame.time.slice(0,5),'00:'+String(sec).padStart(2,'0'))
    assert.equal(parseInt(frame.actual[0]),Math.min(72,36+2*sec))
    assert.equal(parseInt(frame.actual[1]),9)
    assert.equal(parseInt(frame.actual[2]),38)
    assert.match(frame.underKeel,/Under keel/)
    if(!chart)assert.ok(frame.fov===46&&frame.distanceM>80&&frame.distanceM<100)
    return frame
  }
  async function orbit(dx,dy){
    await p.mouse.move(576,305)
    await p.mouse.down()
    await p.mouse.move(576+dx,305+dy,{steps:4})
    await p.mouse.up()
    await p.mouse.move(2,2)
    await tick(1000)
  }
  await orbit(102,15)
  const start=await capture('beam',0)
  assert.ok(start.paused)
  assert.deepEqual(start.orders,[36,9,38])
  await p.locator('#heading').press('PageUp')
  await p.locator('#heading').blur()
  await p.keyboard.press('Space')
  for(let i=0;i<6;i++)await tick(1000)
  const turn=await capture('turn',6)
  assert.deepEqual(turn.orders,[72,9,38])
  assert.ok(!turn.paused)
  await orbit(-102,-15)
  for(let i=7;i<12;i++)await tick(1000)
  await capture('quarter',12)
  for(let i=12;i<19;i++)await tick(1000)
  await p.keyboard.press('Space')
  await tick(250)
  const settled=await capture('settled',19)
  assert.ok(settled.paused)
  await p.keyboard.press('v')
  await tick(250)
  const chart=await capture('chart',19,true)
  await p.keyboard.press('v')
  await tick(250)
  const back=await capture('back',19)
  for(const sample of [chart,back]){
    for(const key of ['time','actual','orders','paused','underKeel','mode','track'])assert.deepEqual(sample[key],settled[key])
  }
  assert.equal(back.angle,settled.angle)
  assert.equal(back.distanceM,settled.distanceM)
  await p.close()
}
try{
  await trial(2,'shallow')
  await trial(1,'deep')
  const [a,b]=report.runs
  for(const [i,f] of a.frames.entries()){
    for(const key of ['orders','actual','time','rate','angle','distanceM','track'])assert.deepEqual(f[key],b.frames[i][key])
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
