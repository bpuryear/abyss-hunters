// Restore a real watch immediately before the pilot changes passages.
import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {encodeBattle,decodeBattle} from '../single-check.js'
const s=startEncounter(512345115,false,0,true,'ocean112','auto'),inputs=[[0,'ocean112',0,'auto']]
function issue(k,v=null){inputs.push([s.time,k,v]);order(s,k,v)}
function run(t){while(!s.result&&s.time<t){step(s);respond(s)}assert.equal(s.time,t)}
function sail(){if(!s.battle.guided)issue('guide');issue('speed',16)}
issue('divert');sail();run(60);issue('speed',0);run(180);sail();run(642)
const raw=encodeBattle(s,inputs)
assert.deepEqual(decodeBattle(raw).state,s)
const dir=process.env.OUT||'/tmp/pilot135'
await mkdir(dir,{recursive:true})
const body=await readFile('dist/Abyss.html')
const b=await chromium.launch({executablePath:'/usr/bin/chromium'})
try{
  const p=await b.newPage({viewport:{width:1280,height:720}})
  const errors=[],reports=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(data=>localStorage.setItem('abyss.single.1',data),raw)
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const click=async selector=>{
    const rect=await p.locator(selector).boundingBox()
    assert.ok(rect,selector)
    await p.mouse.click(rect.x+rect.width/2,rect.y+rect.height/2)
    await p.clock.fastForward(100)
  }
  const shot=async name=>{
    const report=await p.innerText('#chartReading')
    console.log(name,report)
    reports.push(report)
    await p.screenshot({path:dir+'/'+name+'.jpg',quality:88})
    return report
  }
  await click('[data-act=continueBattle]')
  await p.keyboard.press('i')
  await p.clock.fastForward(100)
  await click('[data-inspect=G1]')
  await click('[data-act=readCivilian]')
  assert.match(await shot('before'),/Fjord · 10:42 · Paused/)
  await click('[data-act=nextEvent]:visible')
  for(let i=0;i<20&&!(await p.innerText('#clock')).startsWith('10:43');i++)await p.clock.fastForward(100)
  assert.match(await shot('after'),/10:43.*Holds swapped.*North 12 s · Outer 210 s/s)
  await click('#openReading')
  await click('[data-inspect=G3]')
  await click('[data-act=readCivilian]')
  assert.match(await shot('changed'),/Puffin · 10:43/)
  await click('#dismissReading')
  assert.equal(await p.isVisible('#chartReading'),false)
  assert.equal(await p.inputValue('#readShip'),'')
  assert.deepEqual(errors,[])
  await writeFile(dir+'/pilot.json',JSON.stringify({reports,errors,sha256:createHash('sha256').update(body).digest('hex')},null,2)+'\n')
  console.log('PASS')
}finally{await b.close()}
