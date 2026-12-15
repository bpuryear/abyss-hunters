import {chromium} from 'playwright-core'
import assert from "node:assert/strict"
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const file=n=>fileURLToPath(new URL(n,import.meta.url))
const body=await readFile(file('../dist/Abyss.html'))
const out=resolve(process.env.OUT||'results/core59')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
const p=await b.newPage({viewport:{width:1280,height:720}})
p.setDefaultTimeout(30000)
p.on('pageerror',e=>summary.errors.push(e.message))
await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
const now=new Date('2026-01-01')
await p.clock.install({time:now})
await p.goto('http://localhost/play')
await p.evaluate(()=>document.fonts.ready.then(()=>true))
await p.clock.pauseAt(new Date(+now+60000))
const tick=ms=>p.clock.fastForward(ms)
const key=k=>p.keyboard.press(k)
const click=async act=>{
const el=p.locator('[data-act="'+act+'"]:visible').last()
await el.evaluate(e=>e.scrollIntoView({block:'nearest'}))
const r=await el.boundingBox()
if(!r)throw Error('Hidden '+act)
await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
}
const shot=async name=>{
await p.mouse.move(1,1)
await tick(40)
const ui=await p.evaluate(()=>({clock:document.querySelector('#clock').innerText,visibleButtons:[...document.querySelectorAll('button')].filter(x=>x.getClientRects().length&&!x.closest('[hidden]')&&(!document.querySelector('dialog[open]')||x.closest('dialog'))).map(x=>x.innerText||x.title)}))
summary.steps.push({name,...ui})
console.log(name,ui.clock,ui.visibleButtons.length)
await p.screenshot({path:resolve(out,name+'.png')})
}
summary.seed='118'
await click('planner')
async function choose(selector){
  const el=p.locator('#planner '+selector)
  await el.evaluate(e=>e.scrollIntoView({block:'nearest'}))
  const r=await el.boundingBox()
  assert.ok(r,'Missing '+selector)
  await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
  assert.equal(await el.getAttribute('aria-pressed'),'true')
}
await choose('[data-size=crossing]')
await p.fill('#encounterNumber',summary.seed)
await choose('[data-route=outer]')
assert.equal(await p.inputValue('#encounterNumber'),summary.seed)
await shot('plan')
await click('launchPlan')
await key('Space')
await p.waitForSelector('#sea:visible')
await click('chart')
const paused=()=>p.isVisible('[data-act=pause].active')
const time=async()=> (await p.innerText('#clock')).slice(0,5)
const state=()=>p.evaluate(()=>({
  clock:document.querySelector('#clock').innerText,
  helm:document.querySelector('#helm').innerText,
  main:document.querySelector('#mainLane').innerText,
  outer:document.querySelector('#alternateLane').innerText
}))
async function chart(name){
  await shot(name)
  assert.ok(await paused()&&await p.isVisible('#map')&&await p.isHidden('#sea')&&await p.isHidden('#panel'))
  const data=await state()
  summary.steps.at(-1).chart=data
  return data
}
assert.match((await chart('opening')).outer,/◆/)
summary.stops=[]
for(let i=0;i<25&&await time()<'08:46';i++){
  const start=await time()
  await click('nextEvent')
  for(let n=0;n<100&&!await paused();n++)await tick(1000)
  const stop=await time()
  summary.stops.push({stop,hint:await p.innerText('#hintText')})
  console.log('stop',stop)
  assert.ok(await paused()&&stop>start,'Next event stalled')
}
const before=await chart('approach')
assert.equal(await time(),'08:46')
assert.match(before.outer,/Bergen/i)
assert.match(before.outer,/◆/)
async function review(name){
  await click('changeLane')
  await shot(name)
  const dialog=p.locator('#panel[open] #passageReview')
  assert.ok(await dialog.isVisible(),'Missing passage review')
  summary.steps.at(-1).review=await dialog.innerText()
  assert.match(summary.steps.at(-1).review,/18:41/)
  assert.match(summary.steps.at(-1).review,/15:46/)
  assert.deepEqual(await state(),before,'Preview changed live orders')
}
await review('review')
await key('Escape')
assert.deepEqual(await chart('cancelled'),before,'Escape changed live orders')
await review('repeated')
await click('confirmPassage')
const saved=await chart('switched')
assert.equal(saved.clock,before.clock)
assert.match(saved.main,/◆.*18:41/)
assert.doesNotMatch(saved.outer,/◆/)
await key('Escape')
await click('quit')
await click('leaveBattle')
await p.waitForSelector('#home [data-act=continueBattle]:visible')
await p.reload()
await click('continueBattle')
assert.deepEqual(await chart('restored'),saved,'Reload changed passage or helm')
await click('nextEvent')
for(let i=0;i<100&&!await paused();i++)await tick(1000)
assert.ok(await paused()&&await time()>'08:47')
summary.nextAfterRestore=await time()
assert.deepEqual(summary.errors,[])
console.log('PASS',summary.sha256,summary.seed,saved.clock,saved.main)
}finally{
await b.close()
await writeFile(resolve(out,'compare.json'),JSON.stringify(summary,null,2)+'\n')
}
