// Reproduce an annotation-only conflict using real shared storage and two tabs.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
try{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}})
  const url='http://localhost/play',errors=[]
  ctx.on('page',page=>page.on('pageerror',e=>errors.push(e.message)))
  ctx.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await ctx.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await ctx.clock.install({time:now})
  const first=await ctx.newPage()
  await first.goto(url)
  await ctx.clock.pauseAt(new Date(+now+60000))
  const tick=()=>ctx.clock.fastForward(100)
  async function act(p,key){
    const el=p.locator('[data-act='+key+']:visible')
    const box=await el.boundingBox()
    assert.ok(box,key)
    await p.mouse.click(box.x+box.width/2,box.y+box.height/2)
    await tick()
  }
  async function measure(p,x){
    assert.ok(await p.isVisible('[data-act=pause].active'))
    await act(p,'measure')
    const box=await p.locator('#map').boundingBox()
    for(const [u,v] of [[.23,.34],[x,.57]]){
      await p.mouse.click(box.x+box.width*u,box.y+box.height*v)
      await tick()
    }
    const label=await p.innerText('#measureLength')
    assert.match(label,/^\d+(\.\d+)? k?m$/)
    await act(p,'measure')
    return label
  }
  async function save(p){
    await act(p,'menu')
    await act(p,'saveBattle')
  }
  async function dialog(p,title){
    const heading=p.locator('#panel[open] h2:not(:text-is("Saving battle"))')
    await heading.waitFor({timeout:8000})
    assert.equal(await heading.innerText(),title)
  }
  const snapshot=p=>p.evaluate(()=>{
    const key='abyss.single.1'
    return {raw:localStorage.getItem(key),backup:localStorage.getItem(key+'.backup'),
      annotation:JSON.parse(localStorage.getItem(key+'.inspection'))}
  })
  async function resume(p,label){
    await p.goto(url)
    await act(p,'continueBattle')
    assert.ok(await p.isVisible('[data-act=pause].active'))
    assert.equal(await p.innerText('#measureLength'),label)
  }

  await act(first,'ocean')
  await first.waitForSelector('#sea:visible')
  if(!await first.isVisible('[data-act=pause].active'))await first.keyboard.press('Space')
  await first.keyboard.press('v')
  await tick()
  const original=await measure(first,.42)
  await save(first)
  await dialog(first,'Battle saved')
  const before=await snapshot(first)
  assert.ok(before.raw)
  assert.equal(before.annotation.raw,before.raw)
  assert.equal(before.annotation.points.length,2)

  // Both tabs continue the exact checkpoint. Only the measurement will differ.
  await resume(first,original)
  const second=await ctx.newPage()
  await resume(second,original)
  await first.bringToFront()
  const stale=await measure(first,.53)
  await save(first)
  await dialog(first,'Replace battle save?')
  await second.bringToFront()
  const newest=await measure(second,.71)
  assert.equal(new Set([original,stale,newest]).size,3)
  await save(second)
  await dialog(second,'Replace battle save?')
  await act(second,'replaceBattle')
  await dialog(second,'Battle saved')
  const saved=await snapshot(second)
  assert.equal(saved.raw,before.raw)
  assert.equal(saved.backup,before.backup)
  assert.equal(saved.annotation.raw,before.raw)
  assert.equal(saved.annotation.id,before.annotation.id)
  assert.equal(saved.annotation.points.length,2)
  assert.notDeepEqual(saved.annotation.points,before.annotation.points)

  await first.bringToFront()
  await dialog(first,'Replace battle save?')
  assert.deepEqual(await snapshot(first),saved)
  await act(first,'replaceBattle')
  await dialog(first,'Battle not saved')
  assert.deepEqual(await snapshot(first),saved)
  await resume(first,newest)
  assert.deepEqual(errors,[])
  console.log({sha256:createHash('sha256').update(body).digest('hex'),original,stale,newest,
    result:'Battle not saved',restored:await first.innerText('#measureLength'),errors})
}finally{
  await browser.close()
}
