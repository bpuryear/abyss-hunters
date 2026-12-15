// Restore a real watch as Fjord leaves the group.
import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {encodeBattle,decodeBattle} from '../single-check.js'
const late=!!process.env.MISSED
const s=startEncounter(late?4215518811:1234219929,false,0,true,'ocean112','auto'),inputs=[[0,'ocean112',0,'auto']]
function issue(k,v=null){inputs.push([s.time,k,v]);order(s,k,v)}
function run(t){while(!s.result&&s.time<t){step(s);respond(s)}assert.equal(s.time,t)}
function sail(){if(!s.battle.guided)issue('guide');issue('speed',16)}
issue('divert');sail();run(60);issue('speed',0);run(180);sail();run(late?357:241)
const raw=encodeBattle(s,inputs)
assert.deepEqual(decodeBattle(raw).state,s)
const old=!!process.env.BASELINE
const dir=process.env.OUT||'/tmp/watch137'
await mkdir(dir,{recursive:true})
const body=await readFile(old?'../Abyss-0.136.0.html':'dist/Abyss.html')
const b=await chromium.launch({executablePath:'/usr/bin/chromium'})
try{
  const p=await b.newPage({viewport:{width:1280,height:720}})
  const errors=[]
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
  await click('[data-act=planner]')
  await click('[data-brief=watch]')
  const field=p.locator('#encounterNumber')
  const first=await field.inputValue()
  await click('#drawPlan')
  assert.notEqual(await field.inputValue(),first)
  assert.equal(Number(await field.inputValue())%3,0)
  await p.keyboard.press('Escape')
  await p.clock.fastForward(150)
  await click('[data-act=continueBattle]')
  await p.keyboard.press('q')
  await p.clock.fastForward(150)
  const route=await p.innerText('#passageReview')
  console.log(route)
  if(!old)assert.match(route,late?/After transfer · 210 s · ≥[0-9]+ s late/:/After transfer · 210 s · ≥55 s late/)
  const overflow=await p.locator('#panel').evaluate(el=>[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
  await p.screenshot({path:dir+'/routes.jpg',quality:88})
  await click('#passageReview [data-act=confirmPassage]')
  const done=()=>p.isVisible('#reviewTime')
  for(let i=0;i<25&&!await done();i++){
    await p.keyboard.press('n')
    await p.clock.fastForward(100)
    for(let j=0;j<80&&!await done()&&!await p.isVisible('[data-act=pause].active');j++)await p.clock.fastForward(1000)
  }
  assert.ok(await done())
  const time=await p.innerText('#clock')
  assert.match(time,late?/22:00 \/ 22:00/:/21:07/)
  assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),raw)
  assert.deepEqual(errors,[])
  await p.screenshot({path:dir+'/end.jpg',quality:88})
  await writeFile(dir+'/report.json',JSON.stringify({route,time,overflow,raw,errors,sha256:createHash('sha256').update(body).digest('hex')},null,2)+'\n')
  console.log('PASS',time,overflow)
}finally{await b.close()}
