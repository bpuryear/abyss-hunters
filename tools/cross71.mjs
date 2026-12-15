// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/cross71')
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
summary.seed='145'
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
await choose('[data-preset="145"]')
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
  if(process.env.BASELINE)assert.match(data.lane,/Convoy/i)
  else{
    const expected={
      opening:/ETA 15:18.*Circle clear · Hold locked/is,
      warning:/Clear now · Bergen approaching/i,
      closed:/Inside · Hold locked.*Bergen in circle/is,
      restored:/Inside · Hold locked.*Bergen in circle/is,
      clear:/Inside · Hold locked.*Clear now · Bergen moving away/is
    }
    assert.match(data.lane,expected[name])
    assert.ok(await p.locator('#alternateLane').evaluate(el=>el.offsetHeight<=el.parentElement.clientHeight&&el.scrollWidth<=el.clientWidth),'Passage overflow')
  }
  return data
}
await chart('opening')
async function reach(name,target){
  for(let i=0;i<30&&await time()<target;i++){
    const before=await time()
    await click('nextEvent')
    for(let n=0;n<100&&!await paused();n++)await tick(1000)
    assert.ok(await paused()&&await time()>before,'Next event stalled at '+before)
  }
  const frame=await chart(name)
  console.log(name,frame.lane,summary.steps.at(-1).alert)
  assert.equal(await time(),target)
  return frame
}
const warning=await reach('warning','09:03')
assert.match(warning.lane,/Bergen/i)
await click('changeLane')
await shot('compare')
summary.comparison=await p.innerText('#passageReview')
if(!process.env.BASELINE)assert.match(summary.comparison,/1799 m from the circle edge/)
await key('Escape')
assert.equal(await time(),'09:03')
assert.equal(await p.innerText('#helm'),warning.helm)
const saved=await reach('closed','15:42')
assert.match(saved.lane,/Bergen/i)
if(!process.env.BASELINE){
  await click('changeLane')
  await shot('closed-review')
  summary.closedReview=await p.innerText('#passageReview')
  assert.match(summary.closedReview,/Inside.*Bergen in circle.*Hold locked.*Traffic clear now.*No entry by 22:00 if switched/is)
  await key('Escape')
}
await key('Escape')
await click('quit')
await click('leaveBattle')
await p.waitForSelector('#home [data-act=continueBattle]:visible')
await p.reload()
await click('continueBattle')
assert.deepEqual(await chart('restored'),saved,'Reload changed crossing chart')
const clear=await reach('clear','16:07')
assert.doesNotMatch(clear.lane,/in circle/i)
assert.match(summary.steps.at(-1).alert,/clear/i)
assert.deepEqual(summary.errors,[])
console.log('PASS',summary.sha256)
}finally{
await b.close()
await writeFile(resolve(out,'crossing.json'),JSON.stringify(summary,null,2)+'\n')
}
