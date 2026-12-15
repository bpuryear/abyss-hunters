// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/manual78')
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
await reach('warning','06:06')
await click('menu')
await click('quit')
await click('leaveBattle')
await p.waitForSelector('#home [data-act=continueBattle]:visible')
const raw=await p.evaluate(()=>localStorage.getItem('abyss.single.1'))
summary.checkpoint=JSON.parse(raw)
console.log(summary.checkpoint)
assert.deepEqual(summary.checkpoint.slice(0,3),[4,163,366])
assert.equal(summary.checkpoint[3][0][1],'crossing')
assert.equal(summary.checkpoint[3][0][2],1)
const sample=async()=>p.evaluate(()=>({
  clock:document.querySelector('#clock').innerText.slice(0,5),paused:!!document.querySelector('[data-act=pause].active'),
  rate:document.querySelector('[data-rate].active')?.dataset.rate,
  seeking:!!document.querySelector('[data-act=nextEvent].active'),
  alert:document.querySelector('#hint').innerText
}))
for(const pass of ['manual','next']){
  await p.reload()
  await click('continueBattle')
  await tick(100)
  assert.equal(await time(),'06:06')
  assert.ok(await paused())
  if(pass==='manual'){
    const r=await p.locator('[data-rate="32"]').boundingBox()
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    assert.equal((await sample()).rate,'32')
    await click('pause')
  }else await click('nextEvent')
  await p.mouse.move(2,2)
  const frames=summary[pass]=[]
  for(let i=0;i<65;i++){
    await tick(32)
    const f=await sample()
    frames.push(f)
    if(f.clock==='06:20'||f.clock==='06:54'||f.paused)await p.screenshot({path:resolve(out,pass+'-'+f.clock.replace(':','')+'.png')})
    if(f.paused||f.clock>='06:56')break
    assert.equal(f.rate,'32')
    assert.equal(f.seeking,pass==='next')
  }
  const last=frames.at(-1)
  console.log(pass,last)
  if(pass==='manual'){
    assert.ok(last.clock>'06:54'&&!last.paused&&last.rate==='32')
    await click('pause')
  }else{
    assert.ok(last.paused&&!last.seeking)
    assert.equal(last.clock,'06:54')
    assert.equal(last.rate,'1')
  }
}
assert.deepEqual(summary.errors,[])
console.log('PASS',summary.sha256)
}finally{
await b.close()
await writeFile(resolve(out,'manual.json'),JSON.stringify(summary,null,2)+'\n')
}
