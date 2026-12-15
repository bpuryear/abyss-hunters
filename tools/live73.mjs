// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/live73')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
import {pathToFileURL} from 'node:url'
const load=file=>import(pathToFileURL(resolve(file)).href)
const [{startEncounter},{step},{respond},{encodeBattle,decodeBattle}]=await Promise.all(['planner.js','sim.js','combat-watch.js','single-check.js'].map(load))
const state=startEncounter(145,true,0,true,'crossing')
for(let n=0;n<426;n++){step(state);respond(state)}
const raw=encodeBattle(state,[[0,'crossing',1]])
assert.equal(decodeBattle(raw).state.time,426)
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),seed:145,time:426,steps:[],issues:[],errors:[]}
try{
const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1})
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
  const mode=act('formation')
  async function sample(name,clock,formation=true,stopped=true){
    await p.mouse.move(1,1)
    const data=await p.evaluate(()=>{
      const text=q=>document.querySelector(q).innerText
      const tags=[...document.querySelectorAll('#formationLabels [data-ship]')].filter(e=>e.getClientRects().length).map(e=>{
        const rect=e.getBoundingClientRect(),x=rect.x+rect.width/2,y=rect.y+rect.height/2
        return {id:e.dataset.ship,label:e.innerText,x,y,clickable:!e.disabled&&e.contains(document.elementFromPoint(x,y))}
      })
      return {clock:text('#clock').slice(0,5),watch:text('#watch'),tags,rate:document.querySelector('[data-rate].active')?.dataset.rate}
    })
    summary.steps.push({name,...data})
    console.log(name,data.clock,data.tags.map(e=>[e.label,e.x,e.y,e.clickable]),data.watch)
    if(stopped)await p.screenshot({path:resolve(out,name+'.png')})
    assert.equal(await paused(),stopped)
    assert.equal(data.clock,clock)
    assert.equal(data.rate,'1')
    assert.equal(await mode.getAttribute('aria-pressed'),String(formation))
    assert.match(data.watch,formation?/convoy formation/i:/watching bergen/i)
    assert.deepEqual(data.tags.map(e=>e.id),formation?['G1','G2','G3']:[])
    assert.ok(data.tags.every(e=>e.clickable),'Label obscured at '+name)
    return data.tags
  }
  await click(act('continueBattle'))
  await click(act('external'))
  await p.waitForSelector('#sea:visible')
  await click(act('convoy'))
  await click(mode)
  await tick()
  const first=await sample('formation','07:06')
  assert.equal(first[1].label.toLowerCase(),'bergen')
  await click(p.locator('[data-ship=G2]'))
  await sample('bergen','07:06',false)
  await click(mode)
  await tick()
  const start=await sample('returned','07:06')
  await p.keyboard.press('Space')
  for(let i=1;i<=5;i++){
    await p.clock.fastForward(1000)
    await sample('live-'+i,'07:'+String(6+i).padStart(2,'0'),true,false)
  }
  await key('Space')
  const end=await sample('paused','07:11')
  summary.motion=start.map(({id,x,y},i)=>({id,dx:end[i].x-x,dy:end[i].y-y}))
  // A tracking camera recenters the whole group. Relative motion may be
  // subpixel at this range. Check all three world positions against the
  // visible civilian reports, separately from rounded label movement.
  const {civilianReport}=await load('civilian-report.js')
  const reports=()=>state.battle.convoy.members.map(({id,x,y})=>({id,x,y,range:civilianReport(state,id).range}))
  const from=reports()
  for(let i=0;i<5;i++){step(state);respond(state)}
  const to=reports()
  await key('i')
  summary.positions=[]
  for(const [index,ship] of to.entries()){
    await click(p.locator('[data-inspect='+ship.id+']'))
    const report=await p.innerText('#memberReport')
    summary.positions.push({start:from[index],end:ship,report})
    assert.ok(report.includes(ship.range),report)
    assert.notEqual(from[index].range,ship.range)
    assert.ok(Math.hypot(ship.x-from[index].x,ship.y-from[index].y)>0)
  }
  await key('Escape')
  await sample('report-back','07:11')
  assert.deepEqual(summary.errors,[])
}finally{
  await b.close()
  await writeFile(resolve(out,'live.json'),JSON.stringify(summary,null,2)+'\n')
}
