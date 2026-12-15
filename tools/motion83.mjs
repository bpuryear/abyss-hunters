// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/motion83')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
import {pathToFileURL} from 'node:url'
const load=file=>import(pathToFileURL(resolve(file)).href)
const [{startEncounter},{step},{encodeBattle,decodeBattle}]=await Promise.all(['planner.js','sim.js','single-check.js'].map(load))
const seed=Number(process.env.SEED||371),start=Number(process.env.START||186)
const state=startEncounter(seed,true,0,true,'crossing')
for(let n=0;n<start;n++){step(state)}
const raw=encodeBattle(state,[[0,'crossing',1]])
assert.equal(decodeBattle(raw).state.time,start)
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),seed,time:start,steps:[],issues:[],errors:[]}
try{
const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1})
  p.setDefaultTimeout(120000)
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(value=>localStorage.setItem('abyss.single.1',value),raw)
  await p.reload()
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=()=>p.clock.fastForward(150)
  const act=name=>p.locator('[data-act="'+name+'"]:visible').last()
  async function click(el){
    const r=await el.boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,'Control clipped: '+el)
    assert.ok(await el.evaluate(e=>{
      const r=e.getBoundingClientRect()
      return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }),'Control obscured: '+el)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await tick()
  }
  const paused=()=>p.isVisible('[data-act=pause].active')
  const key=async k=>{await p.keyboard.press(k);await tick()}
  summary.viewport={width,height}
  await click(act('continueBattle'))
  await tick()
  await p.mouse.move(1,1)
  await p.screenshot({path:resolve(out,'restore.png')})
  await click(act('external'))
  await p.waitForSelector('#sea:visible')
  await click(act('convoy'))
  await click(act('formation'))
  summary.baseline=process.env.BASELINE==='1'
  if(!summary.baseline)await click(act('lockFrame'))
  await p.mouse.move(1,1)
  await p.clock.fastForward(1800)
  const stamp=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
  const read=async elapsed=>{
    const frame=await p.evaluate(()=>{
      const q=s=>document.querySelector(s)
      const tags=[...document.querySelectorAll('#formationLabels [data-ship]')].map(e=>{
        const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
        return {id:e.dataset.ship,text:e.innerText,x,y,box:r.toJSON(),leader:getComputedStyle(e).getPropertyValue('--leader'),hit:e.contains(document.elementFromPoint(x,y))}
      })
      return {clock:q('#clock').innerText.slice(0,5),rate:q('[data-rate].active').dataset.rate,
        locked:q('[data-act=lockFrame]')?.getAttribute('aria-pressed'),watch:q('#watch').innerText,
        map:q('#map').getBoundingClientRect().toJSON(),panel:q('#battle').getBoundingClientRect().toJSON(),tags}
    })
    frame.elapsed=elapsed
    for(const tag of frame.tags){
      const v=state.battle.convoy.members.find(ship=>ship.id===tag.id)
      tag.world={x:v.x,y:v.y,speed:v.speed,job:v.job}
      const first=summary.steps[0]?.tags.find(t=>t.id===tag.id)??tag
      tag.dx=tag.x-first.x;tag.dy=tag.y-first.y
      tag.metres=Math.hypot(v.x-first.world.x,v.y-first.world.y)
      tag.range=(Math.hypot(v.x-state.x,v.y-state.y)/1000).toFixed(2)
      if(!tag.hit||!tag.text.includes(tag.range))summary.issues.push({elapsed,id:tag.id,range:tag.range,hit:tag.hit,text:tag.text})
    }
    summary.steps.push(frame)
    console.log(frame.clock,frame.tags.map(t=>[t.id,t.world.speed.toFixed(1),t.dx,t.dy,t.metres.toFixed(2)]))
    await p.screenshot({path:resolve(out,'frame-'+elapsed+'.png')})
    assert.equal(frame.clock,stamp(start+elapsed))
    assert.equal(frame.rate,'1')
    assert.equal(await paused(),elapsed===0)
    assert.equal(frame.tags.length,3)
    if(!summary.baseline)assert.equal(frame.locked,'true')
  }
  await read(0)
  await p.keyboard.press('Space')
  for(let i=1;i<=30;i++){
    await p.clock.fastForward(1000)
    step(state)
    if(i%10===0)await read(i)
  }
  await key('Space')
  assert.ok(await paused())
  if(!summary.baseline){
    const stopped=summary.steps.at(-1).tags.filter(tag=>tag.metres===0)
    assert.ok(stopped.length)
    for(const {id} of stopped)for(const frame of summary.steps){
      const tag=frame.tags.find(t=>t.id===id)
      assert.ok(Math.abs(tag.dx)<=1&&Math.abs(tag.dy)<=1)
    }
    await key('g')
    assert.equal(await act('lockFrame').getAttribute('aria-pressed'),'false')
    await key('g')
    await key('l')
    assert.equal(await act('lockFrame').getAttribute('aria-pressed'),'true')
    await key('l')
    await click(p.locator('[data-rate="32"]'))
    await p.keyboard.press('Space')
    for(let n=0;n<12&&await act('lockFrame').getAttribute('aria-pressed')==='true';n++)
      await p.clock.fastForward(1000)
    summary.release=await p.innerText('#watch')
    assert.match(summary.release,/Tracking resumed/)
    assert.equal(await act('lockFrame').getAttribute('aria-pressed'),'false')
    await key('Space')
    await p.screenshot({path:resolve(out,'release.png')})
  }
  assert.deepEqual(summary.errors,[])
  assert.deepEqual(summary.issues,[])
  console.log('PASS',summary.sha256)
}finally{
  await b.close()
  await writeFile(resolve(out,'motion.json'),JSON.stringify(summary,null,2)+'\n')
}
