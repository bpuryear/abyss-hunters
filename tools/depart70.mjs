// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/depart70')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=1280,height=720
  for(const [id,helm,speed] of [['north','auto','16'],['outer','manual','9']]){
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
const click=async selector=>{
  const el=p.locator(selector+':visible').last()
  await el.evaluate(e=>e.scrollIntoView({block:'nearest'}))
  const r=await el.boundingBox()
  assert.ok(r&&await el.evaluate(e=>{
    const b=e.getBoundingClientRect()
    return e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
  }),'Obscured '+selector)
  await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
  await tick(80)
}
const shot=async suffix=>{
  await p.mouse.move(1,1)
  await tick(120)
  await p.screenshot({path:resolve(out,'depart-'+id+'-'+suffix+'.png')})
}
const chosen=async key=>p.locator('#planner [data-'+key+'][aria-pressed=true]').getAttribute('data-'+key)
const action=name=>click('[data-act='+name+']')
const route=id==='north'?/North passage/i:/Outer reach/i
const target=helm==='auto'?/Auto helm.*North/i:/Manual helm/i
const plan={id,helm,speed,checks:[]}
summary.steps.push(plan)
await action('planner')
assert.equal(await chosen('size'),'ocean')
assert.equal(await chosen('route'),'north')
if(id==='outer')await click('[data-route=outer]')
await click('[data-helm='+helm+']')
await click('[data-route='+(id==='outer'?'north':'outer')+']')
assert.equal(await chosen('helm'),helm)
await click('[data-route='+id+']')
if(id==='north'){
  await p.fill('#encounterNumber','9')
  assert.match(await p.innerText('#sailingNote'),/Reach circle ~14:21.*Hold blocked until 14:57/s)
  await shot('closed')
  await p.fill('#encounterNumber','0')
  assert.match(await p.innerText('#sailingNote'),/Closure interrupts hold/)
  await shot('interrupted')
  await p.fill('#encounterNumber','1987')
}
assert.match(await p.innerText('#sailingNote'),id==='north'?/Reach circle ~15:47/:/No arrival by deadline/)
assert.equal(await chosen('route'),id)
assert.equal(await chosen('helm'),helm)
plan.preview=await p.innerText('#planner')
await shot('plan')
async function launch(name){
  await action(name)
  await key('Space')
  await p.waitForSelector('#game.single.exterior #sea:visible')
  await action('chart')
}
async function check(phase,expected){
  await shot(phase)
  const state=await p.evaluate(()=>({
    time:document.querySelector('#clock').innerText.slice(0,5),
    mode:document.querySelector('#helmMode').innerText,
    speed:document.querySelector('#speed').value,
    heading:document.querySelector('#heading').value,
    depth:document.querySelector('#depth').value
  }))
  plan.checks.push({phase,...state})
  console.log(id,phase,state)
  assert.ok(await p.isVisible('[data-act=pause].active')&&await p.isVisible('#map')&&await p.isHidden('#sea'))
  assert.match(state.mode,target)
  assert.equal(state.speed,speed)
  if(expected)assert.equal(state.time,expected)
  return state
}
const menu=async()=>{
  await action('menu')
  const text=await p.innerText('#panel')
  assert.match(text,route)
  assert.match(text,/Encounter\s+#?1987\b/i)
  plan.checks.at(-1).menu=text
}
await launch('launchPlan')
const opening=await check('opening','00:00')
await key('Space')
for(let i=0;i<5;i++)await tick(1000)
await key('Space')
const saved=await check('save','00:05')
await menu()
await action('saveBattle')
await p.waitForSelector('#panel[open] h2:has-text("Battle saved")')
assert.match(await p.innerText('#panel h2'),/^Battle saved$/i)
await p.reload()
await p.waitForSelector('[data-act=continueBattle]:visible')
await action('continueBattle')
assert.deepEqual(await check('restored',saved.time),saved)
await menu()
await action('restart')
await launch('replay')
assert.deepEqual(await check('restart','00:00'),opening)
await menu()
await p.close()
}
assert.deepEqual(summary.errors,[])
}finally{
  await b.close()
  await writeFile(resolve(out,'depart.json'),JSON.stringify(summary,null,2)+'\n')
}
