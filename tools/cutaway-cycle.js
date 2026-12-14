// Run from the project root with node tools/cutaway-cycle.js.
// Real elapsed time, no simulated clock, save injection or external requests.
import assert from 'node:assert/strict'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'

const html=await readFile(process.env.BASELINE||'dist/Abyss.html')
const path=process.env.CUTAWAY_CAPTURE||join(tmpdir(),'cutaway-cycle.png')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader']})
const errors=[],cycles=[]
try{
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
  page.setDefaultTimeout(30000)
  page.on('pageerror',error=>errors.push(error.message))
  page.on('console',msg=>{
    if(msg.type()==='error'||/context lost/i.test(msg.text()))errors.push(msg.text().slice(0,250))
  })
  const url='http://localhost/cutaway'
  await page.route('**/*',route=>{
    if(route.request().url()===url)return route.fulfill({body:html,contentType:'text/html'})
    errors.push('Unexpected request '+route.request().url())
    return route.abort()
  })
  await page.goto(url)
  await page.evaluate(()=>document.fonts.ready)
  console.log('Offline SHA256',createHash('sha256').update(html).digest('hex'))
  const click=name=>page.locator('[data-act="'+name+'"]:visible').last().click()
  const gameClock=async()=> (await page.innerText('#clock')).slice(0,5)
  const seconds=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5))
  const room=i=>page.locator('[data-room="'+i+'"]')
  const canvas=page.locator('#panel[open] .cutawayScene canvas')
  const sheetClock=async()=> (await page.innerText('.sheetLine strong')).match(/\d\d:\d\d/)[0]
  const open=async()=>{
    await page.keyboard.press('d')
    await page.waitForSelector('#panel[open] #damageSheet[data-ready=true]')
    assert.equal(await canvas.count(),1)
    assert.equal(await room(-1).getAttribute('aria-pressed'),'true')
    assert.equal(await sheetClock(),await gameClock())
  }
  const close=async()=>{
    await click('close')
    await page.waitForSelector('#panel[open]',{state:'detached'})
  }
  await click('single')
  await page.waitForSelector('#sea:visible')
  await click('pause')
  await click('chart')
  await click('fold')
  // Seek only through the game's existing unattended events.
  for(let i=0;i<8&&await gameClock()!=='02:39';i++){
    await click('nextEvent')
    await page.waitForSelector('[data-act=pause].active')
  }
  assert.equal(await gameClock(),'02:39')
  await page.evaluate(()=>{
    window.cycleMarks=[]
    window.cycleFrames=[]
    function observe(now){
      if(window.cycleMarks.length%2)window.cycleFrames.push(now)
      requestAnimationFrame(observe)
    }
    requestAnimationFrame(observe)
    document.addEventListener('click',ev=>{
      if(ev.target.closest('[data-act=sheetClock]'))window.cycleMarks.push(performance.now())
    },true)
  })
  let firstCanvas
  for(const i of [1,2,0]){
    await open()
    firstCanvas??=await canvas.elementHandle()
    assert.ok(await canvas.evaluate((el,first)=>el===first,firstCanvas),'Canvas replaced')
    await room((i+1)%3).click()
    await room(i).click()
    const before=await sheetClock()
    const box=await canvas.boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2
    const preDrag=await canvas.screenshot()
    await page.mouse.move(x,y)
    await page.mouse.down()
    await page.mouse.move(x+70,y+20,{steps:4})
    await page.mouse.up()
    assert.ok(!preDrag.equals(await canvas.screenshot()),'No visual change on drag')
    assert.equal(await room(i).getAttribute('aria-pressed'),'true')
    assert.equal(await sheetClock(),before)
    if(i===1)await page.screenshot({path})
    await click('sheetClock')
    await page.waitForSelector('#damageSheet[data-live=true]')
    await page.waitForTimeout(2100)
    await click('sheetClock')
    await page.waitForSelector('#damageSheet[data-live=false]')
    const after=await sheetClock()
    const [a,b]=await page.evaluate(()=>window.cycleMarks.slice(-2))
    const elapsedMs=Math.round(b-a),advanced=seconds(after)-seconds(before)
    await page.waitForTimeout(1200)
    const heldDelta=seconds(await sheetClock())-seconds(after)
    const frames=await page.evaluate(()=>window.cycleFrames.splice(0))
    const gaps=frames.slice(1).map((f,j)=>f-frames[j])
    const longestFrameMs=Math.round(Math.max(0,...gaps))
    const staleMs=Math.round(b-(frames.at(-1)??a))
    const result={room:i,before,after,elapsedMs,advanced,heldDelta,longestFrameMs,staleMs}
    cycles.push(result)
    console.log(result)
    assert.equal(heldDelta,0)
    assert.ok(advanced>0)
    assert.equal(await room(i).getAttribute('aria-pressed'),'true')
    assert.equal(await gameClock(),after)
    await close()
    assert.equal(await gameClock(),after)
  }
  const driftMs=cycles.reduce((sum,c)=>sum+c.advanced*1000-c.elapsedMs,0)
  console.log({driftMs,path})
  await open()
  await room(2).click()
  await click('sheetClock')
  await page.waitForSelector('#damageSheet[data-live=true]')
  await close()
  const start=await gameClock()
  await page.waitForFunction(t=>!document.querySelector('#clock').textContent.startsWith(t),start,{timeout:10000})
  await click('pause')
  await page.waitForSelector('[data-act=pause].active')
  const finish=await gameClock()
  assert.ok(seconds(finish)>seconds(start))
  console.log('Chart advanced on live close',start,finish)
  // The display has whole-second precision and retains partial ticks.
  assert.ok(Math.abs(driftMs)<1500,'Live drift greater than 1.5 seconds')
  assert.deepEqual(errors,[])
}finally{
  console.log({errors})
  await browser.close()
}
