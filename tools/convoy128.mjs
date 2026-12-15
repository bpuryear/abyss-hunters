// BASELINE=1 compares the same auto helm save using the previous mouse-only route control.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import {encodeBattle} from '../single-check.js'

const baseline=process.env.BASELINE==='1'
const out=process.env.OUT||'docs/evidence/core128/convoy'
const name=baseline?'old':'new'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||(baseline?'../Abyss-0.127.0.html':'dist/Abyss.html'))
const s=startEncounter(15,true,0,true,'ocean112','auto')
for(let i=0;i<630;i++)step(s)
assert.equal(s.time,630)
const save=encodeBattle(s,[[0,'ocean112',1,'auto']])
const viewport={width:1280,height:720}
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(data=>localStorage.setItem('abyss.single.1',data),save)
  await p.goto('http://localhost/play')
  await p.locator('[data-act=continueBattle]').click()
  await p.waitForSelector('#mainLane:visible')
  assert.ok(await p.isVisible('[data-act=pause].active'))
  const clock=await p.innerText('#clock')
  assert.match(clock,/10:30/)
  await p.mouse.move(1,1)
  if(baseline)await p.locator('[data-act=changeLane]').click()
  else await p.keyboard.press('q')
  await p.waitForSelector('#passageReview:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const review=await p.innerText('#passageReview')
  const visible=await p.locator('#passageReview').evaluate(e=>{
    const r=e.getBoundingClientRect()
    return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&e.scrollWidth<=e.clientWidth+1
  })
  const report={sha256:createHash('sha256').update(body).digest('hex'),viewport,seed:15,clock,review,visible}
  console.log(report)
  await p.screenshot({path:out+'/'+name+'.jpg',quality:90})
  assert.match(review,/16:45/)
  assert.match(review,/16:50–18:06/)
  assert.match(review,/18:17/)
  if(baseline)assert.doesNotMatch(review,/Convoy during hold/i)
  else assert.match(review,/Convoy during hold/i)
  assert.ok(visible)
  await p.keyboard.press('Escape')
  await p.waitForSelector('#passageReview',{state:'hidden'})
  assert.equal(await p.innerText('#clock'),clock)
  assert.ok(await p.isVisible('[data-act=pause].active'))
  assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),save)
  assert.deepEqual(errors,[])
  await writeFile(out+'/'+name+'.json',JSON.stringify({...report,errors,passed:true},null,2)+'\n')
}finally{await browser.close()}
