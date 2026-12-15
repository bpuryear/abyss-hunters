// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/warning78')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=Number(process.env.WIDTH||1280),height=720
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
async function compare(name,frame){
  await click('changeLane')
  await p.waitForSelector('#passageReview:visible')
  await shot(name)
  const review=await p.locator('#passageReview').evaluate(el=>({
    text:el.innerText,
    overflow:el.scrollWidth>el.clientWidth+1,
    buttons:[...el.querySelectorAll('button')].map(e=>{
      const r=e.getBoundingClientRect()
      return {name:e.innerText,visible:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
    })
  }))
  summary.steps.at(-1).review=review
  console.log(name,review.text)
  assert.match(review.text,process.env.BASELINE?/Outer reach/i:/West exit/i)
  assert.match(review.text,process.env.BASELINE?/North passage/i:/East exit/i)
  assert.ok(!review.overflow&&review.buttons.every(v=>v.visible),'Clipped passage review')
  const keep=p.locator('#passageReview [data-act=close]')
  assert.match(await keep.innerText(),/Keep course/i)
  const r=await keep.boundingBox()
  await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
  await tick(50)
  assert.ok(await p.isHidden('#passageReview')&&await paused())
  assert.equal(await p.innerText('#clock'),frame.clock)
  assert.equal(await p.innerText('#helm'),frame.helm)
  assert.equal(await p.innerText('#alternateLane'),frame.lane)
  return review.text
}
await chart('opening')
const warning=await reach('warning','06:06')
assert.match(warning.lane,/Bergen.*approach/i)
summary.comparison=await compare('compare',warning)
await chart('kept')
const seek=async()=>{
  const before=await time()
  await click('nextEvent')
  for(let n=0;n<120&&!await paused();n++)await tick(1000)
  assert.ok(await paused()&&await time()>before)
  return {clock:await time(),alert:await p.innerText('#hint'),rate:await p.locator('[data-rate].active').getAttribute('data-rate')}
}
summary.next=await seek()
const next=await chart('next')
console.log('Next event',summary.next)
if(!process.env.BASELINE){
  assert.equal(summary.next.clock,'06:54')
  assert.equal(summary.next.rate,'1')
  assert.match(summary.next.alert,/Fjord finished yielding/)
  assert.match(summary.comparison,/Fjord may yield at 06:20/)
  assert.match(summary.comparison,/13:24–14:30/)
  summary.updated=await compare('updated',next)
  assert.match(summary.updated,/13:24–14:30/)
  assert.doesNotMatch(summary.updated,/may yield/)
  assert.equal((await seek()).clock,'07:30')
}
if(summary.next.clock<'06:20')await reach('second-stop','06:20')
if(summary.next.clock>'06:20'){
  await key('Escape')
  await click('restart')
  await click('replay')
  await key('Space')
  await p.waitForSelector('#sea:visible')
  await click('chart')
  await reach('restarted','06:06')
  await click('pause')
  for(let n=0;n<14;n++)await tick(1000)
  if(!await paused())await click('pause')
}
assert.equal(await time(),'06:20')
const yielding=await chart('yielding')
summary.yieldComparison=await compare('yield-compare',yielding)
await key('i')
await p.waitForSelector('#convoySheet:visible')
const fjord=p.locator('[data-inspect=G1]')
const r=await fjord.boundingBox()
await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
await shot('fjord')
summary.fjord=await p.innerText('#convoySheet')
console.log(summary.fjord)
assert.match(summary.fjord,/Fjord/i)
assert.match(summary.fjord,/06:20\s*(Traffic delay|Yielding|Holding for traffic)/i)
await key('Escape')
assert.equal(await time(),'06:20')
if(!process.env.BASELINE){
  assert.match(yielding.lane,/Clear now · Fjord yielding/)
  assert.match(summary.yieldComparison,/Convoy timing uncertain/)
  assert.doesNotMatch(summary.yieldComparison,/Convoy est\./)
  await key('Escape')
  await click('quit')
  await click('leaveBattle')
  await p.waitForSelector('#home [data-act=continueBattle]:visible')
  await p.reload()
  await click('continueBattle')
  assert.deepEqual(await chart('restored'),yielding)
  summary.afterReload=await seek()
  assert.deepEqual(summary.afterReload,summary.next)
  // A passive session ends before the convoy arrives. Use the real pump
  // control to observe entry and clearance, without extending the clock.
  await key('b')
  await tick(40)
  const entry=await reach('entry','13:24')
  assert.match(entry.lane,/Bergen in circle/i)
  const clear=await reach('clear','14:30')
  assert.doesNotMatch(clear.lane,/in circle/i)
  assert.match(clear.lane,/Clear now/i)
}
assert.deepEqual(summary.errors,[])
console.log('PASS',summary.sha256)
}finally{
await b.close()
await writeFile(resolve(out,'warning.json'),JSON.stringify(summary,null,2)+'\n')
}
