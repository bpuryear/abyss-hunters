// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/close118')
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
  p.setDefaultTimeout(300000)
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

  const shot=(name,clip)=>p.screenshot({path:resolve(out,name+'.jpg'),quality:86,clip})
  await click(act('external'))
  await p.waitForSelector('#sea:visible')
  await click(act('convoy'))
  await click(act('formation'))
  await click(act('lockFrame'))
  await p.mouse.move(1,1)
  await p.clock.fastForward(1800)
  const id=summary.id=process.env.ID||'G2'
  await click(p.locator('#formationLabels [data-ship='+id+']'))
  await key('g')
  await p.mouse.move(1,1)
  const clip=await p.evaluate(()=>{
    const rect=id=>document.querySelector(id).getBoundingClientRect()
    const x=Math.ceil(rect('#map').right)+8,y=Math.ceil(rect('#sea').top)+90
    return {x,y,width:Math.floor(rect('#battle').left)-x-8,height:Math.floor(rect('#sea').height)-180}
  })
  const read=async elapsed=>{
    const watch=await p.innerText('#watch')
    const clock=(await p.innerText('#clock')).slice(0,5)
    const {name,speed,x,y}=state.battle.convoy.members.find(v=>v.id===id)
    summary.steps.push({elapsed,watch,clock,name,speed,x,y})
    console.log(summary.steps.at(-1))
    assert.equal(clock,new Date((start+elapsed)*1000).toISOString().slice(14,19))
    assert.ok(watch.includes(name.toUpperCase())&&watch.includes('Camera fixed'))
    assert.ok(await p.isHidden('#formationLabels')&&await p.isHidden('#seaRuler'))
    assert.ok(await paused())
    if(!elapsed)await shot('frame')
    await shot('sea-'+elapsed,clip)
  }
  await read(0)
  await p.keyboard.press('Space')
  for(let i=1;i<=10;i++){
    await p.clock.fastForward(1000)
    step(state)
  }
  await key('Space')
  await read(10)
  await key('p')
  await key('Escape')
  assert.match(await p.innerText('#watch'),/Camera fixed/)
  await click(act('lockFrame'))
  assert.doesNotMatch(await p.innerText('#watch'),/Camera fixed/)
  await key('g')
  await key('r')
  assert.match(await p.innerText('#watch'),/Convoy formation.*Camera fixed/is)
  assert.ok(await p.isVisible('#formationLabels'))
  assert.deepEqual(summary.errors,[])
  summary.passed=true
  console.log('PASS',summary.sha256)
}finally{
  await b.close()
  await writeFile(resolve(out,'motion.json'),JSON.stringify(summary,null,2)+'\n')
}
