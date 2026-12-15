// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/traffic75')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
import {pathToFileURL} from 'node:url'
const load=file=>import(pathToFileURL(resolve(file)).href)
const [{startEncounter},{step},{encodeBattle,decodeBattle}]=await Promise.all(['planner.js','sim.js','single-check.js'].map(load))
const state=startEncounter(63,true,0,true,'crossing')
for(let n=0;n<332;n++){step(state)}
const raw=encodeBattle(state,[[0,'crossing',1]])
assert.equal(decodeBattle(raw).state.time,332)
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),seed:63,time:332,steps:[],issues:[],errors:[]}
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
  summary.viewport={width,height}
  await click(act('continueBattle'))
  await tick()
  await p.mouse.move(1,1)
  await p.screenshot({path:resolve(out,'restore.png')})
  await click(act('external'))
  await p.waitForSelector('#sea:visible')
  await click(act('convoy'))
  const expected=()=>state.battle.convoy.members.map(v=>({id:v.id,name:v.name,job:v.job,speed:v.speed.toFixed(1)+' kn',range:(Math.hypot(v.x-state.x,v.y-state.y)/1000).toFixed(2)+' km'}))
  async function sample(name,clock){
    await p.mouse.move(2,2)
    await tick()
    const rows=await p.evaluate(()=>Array.from(document.querySelectorAll('#groupWatch [data-member]'),e=>{
      const r=e.getBoundingClientRect()
      return {id:e.dataset.member,text:e.innerText,visible:r.width>0&&r.height>0,clickable:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),overflow:[e,...e.children].filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+1).map(n=>n.innerText)}
    }))
    const step={name,clock,expected:expected(),rows,watch:await p.innerText('#watch')}
    summary.steps.push(step)
    assert.equal(await paused(),true)
    assert.equal(await p.locator('[data-rate].active').getAttribute('data-rate'),'1')
    assert.equal((await p.innerText('#clock')).slice(0,5),clock)
    await p.screenshot({path:resolve(out,name+'-roster.png')})
    if(process.env.BASELINE)await key('i')
    else{
      step.notice=await p.innerText('#trafficNotice')
      assert.match(step.notice,name==='before'?/Fjord · Yielding for 02:02/:/Fjord · Delay ended at 05:33/)
      await click(p.locator('#trafficNotice'))
      assert.ok(await p.isVisible('[data-inspect=G1][aria-pressed=true]'))
    }
    await p.waitForSelector('#convoySheet:visible')
    if(!await p.isVisible('[data-inspect=G1][aria-pressed=true]'))await click(p.locator('[data-inspect=G1]'))
    await p.mouse.move(2,2)
    step.inspector=await p.innerText('#convoySheet')
    step.report=await p.innerText('#memberReport')
    step.history=await p.innerText('#memberHistory')
    await p.screenshot({path:resolve(out,name+'-inspector.png')})
    console.log(name,step.watch,rows.map(r=>r.text),step.inspector)
    for(const v of step.expected){
      const row=rows.find(r=>r.id===v.id)
      if(!row?.visible||!row?.clickable||!row.text.includes(v.name)||!row.text.includes(v.speed)||!step.inspector.includes(v.name)||row.overflow.length)summary.issues.push({name,row,v})
    }
    if(!process.env.BASELINE){
      assert.match(rows[2].text,/Pacing Bergen/)
      assert.match(step.inspector,/Bergen\s+Engine trouble/)
      assert.match(step.inspector,/Puffin\s+Matching Bergen’s pace/)
      assert.match(step.history,name==='before'?/03:30\s+Yielding to traffic · 02:02/:/05:33\s+Under way\s+03:30\s+Yielded to traffic · 02:03/)
    }
    const fjord=step.expected[0]
    if(!step.report.includes(fjord.speed)||!step.report.includes(fjord.range)||!step.inspector.includes(clock))summary.issues.push({name,report:step.report,fjord})
    await key('Escape')
    assert.equal(await paused(),true)
    assert.equal(await p.innerText('#watch'),step.watch)
  }
  await sample('before','05:32')
  await p.keyboard.press('Space')
  for(let i=0;i<2;i++){
    await p.clock.fastForward(1000)
    step(state)
    assert.equal(await paused(),false)
    assert.equal(await p.locator('[data-rate].active').getAttribute('data-rate'),'1')
    assert.equal((await p.innerText('#clock')).slice(0,5),'05:3'+(i+3))
  }
  await key('Space')
  await sample('after','05:34')
  assert.deepEqual(summary.steps.map(v=>v.expected[0].job),['Yielding','Under way'])
  assert.deepEqual(summary.errors,[])
  assert.deepEqual(summary.issues,[])
}finally{
  await b.close()
  await writeFile(resolve(out,'traffic.json'),JSON.stringify(summary,null,2)+'\n')
}
