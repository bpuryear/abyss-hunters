// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/compare77')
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
summary.seed=97;summary.viewport={width,height}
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
await p.locator("#encounterNumber").fill("97")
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
  assert.match(review.text,/Outer reach/i)
  assert.match(review.text,/North passage/i)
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
const warning=await reach('warning','06:29')
assert.match(warning.lane,/Bergen.*approach/i)
summary.comparison=await compare('compare',warning)
await chart('kept')
await click('pause')
await tick(1000)
await click('pause')
const approach=await chart('approach')
assert.equal(await time(),'06:30')
assert.match(approach.lane,/Bergen.*approach/i)
const closed=await reach('closed','12:40')
assert.match(closed.lane,/Bergen.*(circle|inside|closed)/i)
summary.closedReview=await compare('closed-review',closed)
const clear=await reach('clear','14:38')
assert.match(clear.lane,/Bergen.*(away|leaving)/i)
assert.match(summary.steps.at(-1).alert,/clear/i)
summary.clearReview=await compare('clear-review',clear)
assert.deepEqual(summary.errors,[])
console.log('PASS',summary.sha256)
}finally{
await b.close()
await writeFile(resolve(out,'compare.json'),JSON.stringify(summary,null,2)+'\n')
}
