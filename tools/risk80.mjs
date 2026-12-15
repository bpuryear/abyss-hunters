// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/risk80')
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
for(let i=0;i<40&&await time()<'16:07';i++){
 const before=await time()
 await click('nextEvent')
 for(let n=0;n<100&&!await paused();n++)await tick(1000)
 assert.ok(await paused()&&await time()>before,'Next event stalled at '+before)
}
const helm=await p.innerText('#helm')
const verify=async name=>{
 await shot(name)
 assert.equal(await time(),'16:07')
 assert.equal(await p.innerText('#helm'),helm)
 assert.ok(await paused())
 summary.steps.at(-1).focus=await p.evaluate(()=>document.activeElement.innerText?.slice(0,50))
}
await verify('before')
summary.helm=helm
await click('changeLane')
const review=await p.innerText('#passageReview')
await verify('review')
for (const way of ['button','escape']){
 await key('d')
 await verify('crew-'+way)
 const initial=await p.innerText('#damageSheet .sheetLine')
 assert.match(initial,/[1-9] kits? left/)
 assert.ok(await p.isHidden('.sheetClock'))
 const bay=p.locator('#damageSheet [data-detail="0"], #damageSheet [data-detail="1"], #damageSheet [data-detail="2"]').first()
 const which=await bay.getAttribute('data-detail')
 await bay.evaluate(e=>e.scrollIntoView({block:'center'}))
 const r=await bay.boundingBox()
 await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
 await verify('warn-'+way)
 assert.equal(await p.getAttribute('dialog[open] [data-confirm-bay]','data-confirm-bay'),which)
 assert.equal(await p.innerText('dialog[open] [data-act=close]'),'Cancel')
 const back=()=>way==='button'?click('close'):key('Escape')
 await back()
 await verify('canceled-'+way)
 assert.equal(await p.innerText('#damageSheet .sheetLine'),initial)
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.detail),which)
 assert.equal(await p.innerText('dialog[open] [data-act=close]'),'Back to comparison')
 await back()
 await verify('return-'+way)
 assert.equal(await p.innerText('#passageReview'),review)
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'reviewCrew')
}
await click('close')
await verify('after')
assert.ok(await p.isHidden('dialog[open]'))
assert.deepEqual(summary.errors,[])
console.log('PASS',summary.sha256,helm)
}finally{
 await b.close()
 await writeFile(resolve(out,'risk.json'),JSON.stringify(summary,null,2)+'\n')
}
