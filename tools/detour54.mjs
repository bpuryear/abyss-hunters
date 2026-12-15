import {chromium} from 'playwright-core'
import assert from "node:assert/strict"
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const file=n=>fileURLToPath(new URL(n,import.meta.url))
const body=await readFile(file('../dist/Abyss.html'))
await mkdir(file("../docs/evidence/core54/"),{recursive:true})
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
await p.screenshot({path:file("../docs/evidence/core54/"+name+'.png')})
}
await click('ocean')
await key('Space')
await p.waitForSelector('#sea:visible')
await click('chart')
await click('course')
const state=()=>p.evaluate(()=>({
  clock:document.querySelector('#clock').textContent,
  helm:document.querySelector('#helm').textContent,
  eta:document.querySelector('#eta').textContent,
  lane:document.querySelector('#mainLane').textContent,
  paused:document.querySelector('[data-act=pause]').classList.contains('active')
}))
await shot('direct')
const before=summary.before=await state()
assert.ok(before.paused)
const arrival=before.eta.match(/\d+:\d+/)?.[0]
assert.ok(arrival,'Expected a direct arrival time')
const preview=async name=>{
  await click('waypoint')
  const r=await p.locator('#map').boundingBox()
  await p.mouse.click(r.x+.45*r.width,r.y+.53*r.height)
  await shot(name)
  const el=p.locator('#panel[open] #detourPreview')
  assert.ok(await el.isVisible(),'Expected detour preview')
  const text=await el.innerText()
  summary.steps.at(-1).preview=text
  assert.ok(text.includes(arrival),'Preview omitted direct ETA')
  assert.match(await p.innerText('[data-act=confirmDetour]'),/anyway/i)
  assert.match(text,/late|no (?:eta|arrival|entry)|deadline|too slow|beyond|out of time|won[’']t reach|miss/i)
  assert.deepEqual(await state(),before,'Preview changed the live orders')
}
await preview('preview')
await key('Escape')
await shot('cancelled')
assert.ok(await p.isHidden('#panel'))
assert.deepEqual(await state(),before,'Cancel changed orders or clock')
assert.match(await p.innerText('[data-act=waypoint]'),/add waypoint/i)
await preview('repeated')
await click('confirmDetour')
await shot('confirmed')
assert.ok(await p.isHidden('#panel'))
assert.match(await p.innerText('[data-act=waypoint]'),/move w1/i)
const after=summary.after=await state()
assert.ok(after.paused)
assert.equal(after.clock,before.clock)
assert.notEqual(after.helm,before.helm)
assert.match(after.lane,/No entry by 22:00/i)
await click('waypoint')
const box=await p.locator('#map').boundingBox()
await p.mouse.click(box.x+.53*box.width,box.y+.43*box.height)
await shot('move')
assert.match(await p.innerText('#detourPreview'),/Move W1/i)
await key('Escape')
assert.deepEqual(await state(),after)
await click('direct')
await shot('remove')
assert.match(await p.innerText('#detourPreview'),/Go direct/i)
await click('close')
assert.deepEqual(await state(),after)
await click('direct')
await click('confirmDetour')
await shot('restored')
assert.deepEqual(await state(),before)
assert.deepEqual(summary.errors,[])
console.log('PASS',summary.sha256)
}finally{
await b.close()
await writeFile(file('../docs/evidence/core54/detour.json'),JSON.stringify(summary,null,2)+'\n')
}
