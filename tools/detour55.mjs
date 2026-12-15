import {chromium} from 'playwright-core'
import assert from "node:assert/strict"
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const file=n=>process.env.OUT&&n.startsWith('../docs/evidence/core55/')?
  resolve(process.env.OUT,n.slice('../docs/evidence/core55/'.length)):fileURLToPath(new URL(n,import.meta.url))
const body=await readFile(file('../dist/Abyss.html'))
await mkdir(file("../docs/evidence/core55/"),{recursive:true})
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
await p.screenshot({path:file("../docs/evidence/core55/"+name+'.png')})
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
const sideCheck=async()=>{
  const geometry=await p.evaluate(()=>{
    const panel=document.querySelector('#panel[open]'),map=document.querySelector('#map')
    const r=panel.getBoundingClientRect(),m=map.getBoundingClientRect()
    const within=(a,b)=>a.left>=b.left&&a.right<=b.right&&a.top>=b.top&&a.bottom<=b.bottom
    const viewport={top:0,left:0,right:innerWidth,bottom:innerHeight}
    const buttons=['close','confirmDetour'].map(act=>{
      const button=panel.querySelector('[data-act='+act+']'),rect=button.getBoundingClientRect()
      const hit=document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2)
      return {act,inside:within(rect,r)&&rect.width>0&&rect.height>0,hit:!button.disabled&&button.contains(hit)}
    })
    const styles=[getComputedStyle(panel,'::backdrop'),getComputedStyle(panel)]
    for(let el=map;el;el=el.parentElement)styles.push(getComputedStyle(el))
    const blur=styles.flatMap(style=>[style.filter,style.backdropFilter]).filter(value=>value?.includes('blur('))
    return {panel:r.toJSON(),map:m.toJSON(),inside:within(r,viewport),overlap:Math.max(0,m.right-r.left),buttons,blur}
  })
  summary.steps.at(-1).geometry=geometry
  assert.ok(geometry.inside,'Review dialog outside viewport')
  assert.ok(geometry.overlap<=8,'Review dialog extends '+geometry.overlap+'px into chart')
  assert.deepEqual(geometry.blur,[],'Chart should stay sharp')
  for(const button of geometry.buttons)assert.ok(button.inside&&button.hit,button.act+' obscured or disabled')
}
const preview=async name=>{
  await click('waypoint')
  const r=await p.locator('#map').boundingBox()
  await p.mouse.click(r.x+.45*r.width,r.y+.53*r.height)
  await shot(name)
  const el=p.locator('#panel[open] #detourPreview')
  assert.ok(await el.isVisible(),'Expected detour preview')
  await sideCheck()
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
await sideCheck()
assert.match(await p.innerText('#detourPreview'),/Move W1/i)
await key('Escape')
assert.deepEqual(await state(),after)
await click('direct')
await shot('remove')
await sideCheck()
assert.match(await p.innerText('#detourPreview'),/Go direct/i)
await click('close')
await shot('remove-cancelled')
assert.deepEqual(await state(),after)
await click('direct')
await click('confirmDetour')
await shot('restored')
assert.deepEqual(await state(),before)
assert.deepEqual(summary.errors,[])
console.log('PASS',summary.sha256)
}finally{
await b.close()
await writeFile(file('../docs/evidence/core55/detour.json'),JSON.stringify(summary,null,2)+'\n')
}
