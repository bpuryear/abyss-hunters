import {chromium} from 'playwright-core'
import assert from "node:assert/strict"
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const file=n=>fileURLToPath(new URL(n,import.meta.url))
const body=await readFile(file('../dist/Abyss.html'))
await mkdir(file("../docs/evidence/core56/"),{recursive:true})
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
await p.screenshot({path:file("../docs/evidence/core56/"+name+'.png')})
}
await click('ocean')
await key('Space')
await p.waitForSelector('#sea:visible')
await click('convoy')
const state=()=>p.evaluate(()=>({
  clock:document.querySelector('#clock').textContent,
  helm:document.querySelector('#helm').textContent,
  paused:document.querySelector('[data-act=pause]').classList.contains('active')
}))
const before=summary.before=await state()
assert.ok(before.paused)
const check=async name=>{
  await shot(name)
  assert.deepEqual(await state(),before,'Inspection changed orders or time')
  assert.deepEqual(summary.errors,[])
}
const watch=async(name,expected)=>{
  await check(name)
  assert.ok(await p.isVisible('#sea'))
  const identity=await p.locator('#watch:visible').innerText()
  summary.steps.at(-1).identity=identity
  assert.match(identity,expected)
}
await watch('fjord',/watching\s+fjord/i)
// Observe the painted text only. Canvas backing pixels may differ from CSS pixels.
await p.evaluate(()=>{
  const map=document.querySelector('#map'),ctx=map.getContext('2d')
  const fill=ctx.fillText.bind(ctx)
  ctx.fillText=(text,x,y,...args)=>{
    if(/^CONVOY\s*·\s*3$/i.test(text)){
      const r=map.getBoundingClientRect(),m=ctx.measureText(text)
      const point=new DOMPoint(x+(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2,
        y+(m.actualBoundingBoxDescent-m.actualBoundingBoxAscent)/2).matrixTransform(ctx.getTransform())
      window.convoyPoint={x:r.x+point.x*r.width/map.width,y:r.y+point.y*r.height/map.height}
    }
    return fill(text,x,y,...args)
  }
})
const inspect=async name=>{
  await p.evaluate(()=>{window.convoyPoint=null})
  await key('v')
  await check(name+'-chart')
  assert.ok(await p.isHidden('#sea'))
  const pair=p.locator('[data-act=pair]:visible')
  assert.match(await pair.innerText(),/fjord/i)
  const point=await p.evaluate(()=>window.convoyPoint)
  assert.ok(point,'Missing grouped convoy label')
  summary.steps.at(-1).point=point
  await p.mouse.click(point.x,point.y)
  const sheet=p.locator('#panel[open] #convoySheet')
  assert.ok(await sheet.isVisible(),'Expected a civilian inspection sheet')
  await check(name+'-sheet')
  const row=sheet.locator('[data-inspect=G2]')
  const r=await row.boundingBox()
  assert.ok(r,'Bergen missing')
  await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
  await check(name+'-bergen')
  const follow=await p.locator('[data-act=followCivilian]:visible').innerText()
  const paired=await pair.innerText()
  Object.assign(summary.steps.at(-1),{follow,paired})
  assert.match(follow,/bergen/i)
  assert.match(paired,/fjord/i)
  assert.ok(await p.isHidden('#sea'))
}
await inspect('inspect')
await key('Escape')
assert.ok(await p.isHidden('#panel'))
await key('v')
await watch('fjord-return',/watching\s+fjord/i)
await inspect('repeat')
await click('followCivilian')
assert.ok(await p.isHidden('#panel'))
await watch('bergen-follow',/watching\s+bergen/i)
await key('v')
await key('o')
await key('i')
await shot('folded')
assert.equal(await p.evaluate(()=>document.activeElement.dataset.inspect),'G2')
assert.ok(await p.isVisible('#panel[open] [data-act=followCivilian]'))
assert.match(await p.innerText('#cameraName'),/Bergen/i)
await click('close')
await check('folded-return')
console.log('PASS',summary.sha256)
}finally{
await b.close()
await writeFile(file('../docs/evidence/core56/inspect.json'),JSON.stringify(summary,null,2)+'\n')
}
