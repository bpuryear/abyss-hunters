// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/planner70')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=1280,height=720
  for(const [id,name,kits,seconds] of [[0,'Standard',2,60],[1,'Extra hands',1,90],[2,'Extra stores',3,30]]){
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
  await p.screenshot({path:resolve(out,'plan-'+id+'-'+suffix+'.png')})
}
const chosen=async key=>p.locator('#planner [data-'+key+'][aria-pressed=true]').getAttribute('data-'+key)
const info={id,name,kits,seconds,routeChecks:[]}
summary.steps.push(info)
await click('[data-act=planner]')
assert.equal(await chosen('watch'),'0')
await click('[data-watch="'+id+'"]')
if(process.env.STRICT){
  assert.match(await p.innerText('#crewScope'),[/60s shared/,/90s shared/,/Workshop needs 15s more/][id])
  assert.equal(await chosen('helm'),'manual')
}
await shot('ocean')
for(const [key,value] of [['route','outer'],['size','crossing'],['route','north'],['size','drill']]){
  await click('[data-'+key+'="'+value+'"]')
  assert.equal(await chosen(key),value)
  assert.equal(await chosen('watch'),String(id))
  if(process.env.STRICT){
    assert.equal(await chosen('helm'),['outer','crossing'].includes(value)?'auto':'manual')
    const footer=await p.locator('.planFooter').boundingBox()
    assert.ok(footer.y+footer.height<=height)
  }
  info.routeChecks.push([key,value])
  if(value==='crossing')await shot('crossing')
}
assert.equal(await p.inputValue('#encounterNumber'),'1987')
info.planner=await p.innerText('#planner')
info.label=await p.innerText('#planner [data-watch][aria-pressed=true]')
assert.match(info.label,new RegExp(name,'i'))
await shot('drill')
await click('[data-act=launchPlan]')
const time=async()=> (await p.innerText('#clock')).slice(0,5)
const paused=()=>p.isVisible('[data-act=pause].active')
await key('Space')
await p.waitForSelector('#sea:visible')
await click('[data-act=chart]')
for(let n=0;n<8&&await time()<'01:15';n++){
  const before=await time()
  await key('n')
  for(let k=0;k<20&&!await paused();k++)await tick(1000)
  assert.ok(await paused()&&await time()>before,'Next event failed at '+before)
}
assert.equal(await time(),'01:15')
const headers=()=>p.evaluate(()=>['mainStatus','supportTitle','supportStatus'].map(id=>document.getElementById(id).textContent))
const original=await headers()
await click('[data-act=compareCrews]')
await tick(100)
await p.waitForSelector('#panel[open] #damageSheet[data-deck=main][data-ready=true]')
info.clock=await time()
info.header=original
info.breach=await p.innerText('#damageSheet .sheetLine')
info.projection=await p.innerText('#damageSheet .sheetForecast')
await shot('breach')
console.log(name,info.clock,info.header,info.breach)
assert.ok(await paused())
assert.match(info.header[2],new RegExp('Crew '+seconds+'s','i'))
assert.match(info.breach,new RegExp(kits+' kits? left','i'))
assert.equal(await p.inputValue('#pairSupport'),'-1')
await p.close()
}
assert.deepEqual(summary.errors,[])
}finally{
  await b.close()
  await writeFile(resolve(out,'planner.json'),JSON.stringify(summary,null,2)+'\n')
}
