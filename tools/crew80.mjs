// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/crew80')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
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
summary.seed=163;summary.viewport={width,height}
const choose=async q=>{
  const el=p.locator('#planner '+q)
  await el.evaluate(e=>e.scrollIntoView({block:'nearest'}))
  const r=await el.boundingBox()
  assert.ok(r,'Missing '+q)
  await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
  assert.equal(await el.getAttribute('aria-pressed'),'true')
}
await click('planner')
await choose('[data-size=crossing]')
await p.locator("#encounterNumber").fill("163")
await choose('[data-route=outer]')
await choose('[data-helm=auto]')
await shot('plan')
summary.plan=await p.innerText('#sailingNote')
await click('launchPlan')
await key('Space')
await p.waitForSelector('#sea:visible')
await click('chart')
const paused=()=>p.isVisible('[data-act=pause].active')
const time=async()=> (await p.innerText('#clock')).slice(0,5)
async function chart(name){
  await shot(name)
  assert.ok(await paused()&&await p.isVisible('#map')&&await p.isHidden('#sea'))
  const data=await p.evaluate(()=>({
    lane:document.querySelector('#alternateLane').innerText,
    helm:document.querySelector('#helm').innerText,
    clock:document.querySelector('#clock').innerText
  }))
  summary.steps.at(-1).chart=data
  summary.steps.at(-1).alert=await p.innerText("#hint")
  console.log(name,data.lane,summary.steps.at(-1).alert)
  assert.ok(await p.locator('#alternateLane').evaluate(el=>el.offsetHeight<=el.parentElement.clientHeight&&el.scrollWidth<=el.clientWidth),'Passage overflow')
  return data
}
async function reach(name,target){
  for(let i=0;i<40&&await time()<target;i++){
    const before=await time()
    await click('nextEvent')
    for(let n=0;n<120&&!await paused();n++)await tick(1000)
    assert.ok(await paused()&&await time()>before,'Next event stalled at '+before)
  }
  const frame=await chart(name)
  assert.equal(await time(),target)
  return frame
}
await reach('warning','06:06')
const initial=await reach('ready','06:54')
const crew='#passageReview [data-act=reviewCrew]',pump='#damageSheet [data-detail=pump]'
const helmPump=p.locator('#helm [data-act=pump]')
const review=p.locator('#passageReview')
const sheet=p.locator('#damageSheet')
const point=async selector=>{
  const el=p.locator(selector)
  await el.waitFor({state:'visible',timeout:5000})
  const data=await el.evaluate(e=>{
    const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
    return {text:e.innerText,x,y,hit:!e.disabled&&e.contains(document.elementFromPoint(x,y)),focused:document.activeElement===e}
  })
  assert.ok(data.hit,'Obscured or disabled '+selector)
  return data
}
const tap=async selector=>{
  const {x,y}=await point(selector)
  await p.mouse.click(x,y)
  await tick(100)
}
const checkTime=async()=>{
  assert.ok(await paused(),'Clock no longer paused')
  assert.equal(await time(),'06:54')
  assert.equal(await p.locator('[data-rate].active').getAttribute('data-rate'),'1')
}
async function readReview(name){
  await review.waitFor({state:'visible',timeout:5000})
  await shot(name)
  const entry=summary.steps.at(-1)
  entry.focus=await p.evaluate(()=>document.activeElement?.dataset.act)
  entry.review=await review.innerText()
  entry.rows=await review.locator('#crewOutlook tbody tr').evaluateAll(els=>els.map(tr=>Array.from(tr.cells,e=>e.innerText)))
  entry.crew=await point(crew)
  console.log(name,entry.rows,entry.focus)
  assert.ok(await sheet.isHidden())
  assert.match(entry.review,/Outer reach/i)
  assert.match(entry.review,/North passage/i)
  await checkTime()
  return entry
}
async function openSheet(name){
  await tap(crew)
  await sheet.waitFor({state:'visible',timeout:5000})
  await tick(200)
  await shot(name)
  const entry=summary.steps.at(-1)
  entry.sheet=await sheet.innerText()
  entry.pump=await point(pump)
  assert.match(entry.pump.text,/Start pumps/i)
  assert.ok(await review.isHidden())
  await checkTime()
}
assert.equal(await helmPump.getAttribute('aria-pressed'),'false')
await click('changeLane')
const original=await readReview('comparison')
assert.deepEqual(original.rows.map(r=>r[0]),['Keep','Pump','Repair'])
await openSheet('damage')
await key('Escape')
await tick(150)
const back=await readReview('escape')
assert.equal(back.focus,'reviewCrew','Escape did not restore focus to Review crew')
assert.deepEqual(back.rows,original.rows)
assert.equal(await p.innerText('#helm'),initial.helm)
assert.equal(await helmPump.getAttribute('aria-pressed'),'false')
await openSheet('damage-again')
await tap(pump)
const active=await readReview('updated')
assert.deepEqual(active.rows.map(r=>r[0]),['Pumping','Pumps off','Repair'])
for(const [a,b] of [[0,1],[1,0],[2,2]])assert.deepEqual(active.rows[a].slice(1),original.rows[b].slice(1))
assert.equal(await helmPump.getAttribute('aria-pressed'),'true')
await tick(1500)
await checkTime()
await tap('#passageReview [data-act=close]')
await tick(1200)
await checkTime()
assert.ok(await review.isHidden()&&await sheet.isHidden())
summary.final=await chart('kept')
assert.equal(await helmPump.getAttribute('aria-pressed'),'true')
assert.match(await helmPump.innerText(),/Stop pump/i)
assert.match(summary.final.helm,/Max 4/i)
assert.match(summary.final.lane,/Outer reach/i)
// After leaving the comparison, the normal damage panel still owns its clock.
await key('d')
await p.waitForSelector('#damageSheet[data-ready=true]')
assert.ok(await p.isVisible('.sheetClock'))
await key('Escape')
await tick(100)
assert.ok(await sheet.isHidden())
await click('changeLane')
await key('Shift+d')
await p.waitForSelector('#damageSheet[data-ready=true][data-deck=support]')
assert.ok(await p.isHidden('.sheetClock'))
await key('d')
await p.waitForSelector('#damageSheet[data-deck=main]')
await tap('#damageSheet [data-detail="0"]')
await checkTime()
assert.ok(await review.isHidden()&&await sheet.isHidden())
summary.repair=await p.innerText('#helm')
await shot('repair')
assert.match(summary.repair,/60\s*s/i)
assert.deepEqual(summary.errors,[])
console.log('PASS',summary.sha256)
}finally{
await b.close()
await writeFile(resolve(out,'crew.json'),JSON.stringify(summary,null,2)+'\n')
}
