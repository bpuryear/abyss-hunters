import {chromium} from 'playwright-core'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const out=resolve(process.env.OUT||'/tmp/live86')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
const body=await readFile('dist/Hold.html')
const summary={sha256:createHash('sha256').update(body).digest('hex'),errors:[],checks:[]}
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  p.on('pageerror',e=>summary.errors.push(e.message))
  await p.route('**/*',r=>{
    if(r.request().url()==='http://localhost/exercise')return r.fulfill({body,contentType:'text/html'})
    summary.errors.push(r.request().url())
    return r.abort()
  })
  await p.addInitScript(()=>localStorage.setItem('abyss.single.1','existing save'))
  await p.goto('http://localhost/exercise')
  await p.clock.pauseAt(new Date(+now+60000))
  await p.evaluate(()=>document.fonts.ready)
  const click=async selector=>{
    const el=p.locator(selector).last()
    const r=await el.boundingBox()
    assert.ok(r,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
  }
  const check=async rate=>{
    assert.match(await p.innerText('#clock'),/^16:16/)
    assert.match(await p.innerText('#mainLane'),/8\/12/)
    assert.equal(await p.inputValue('#speed'),'0')
    assert.equal(await p.locator('.rates .active').getAttribute('data-rate'),String(rate))
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),'existing save')
  }
  await check(1)
  assert.ok(await p.isVisible('#passageReview'))
  await p.screenshot({path:resolve(out,'exercise.png')})
  await click('#passageReview [data-act=close]')
  for(const rate of [1,32]){
    await click('[data-rate="'+rate+'"]')
    await click('[data-act=pause]')
    await click('[data-act=changeLane]')
    assert.ok(await p.isVisible('#passageReview'))
    await p.clock.fastForward(5000)
    await check(rate)
    await p.keyboard.press('Escape')
    assert.ok(!await p.isVisible('#panel[open]'))
    assert.ok(!await p.isVisible('[data-act=pause].active'))
    await check(rate)
    summary.checks.push({rate,pausedDuringComparison:true,retainedHold:8})
    if(rate===1)await click('[data-act=pause]')
  }
  await p.clock.fastForward(200)
  assert.match(await p.innerText('#reason'),/Mission complete/)
  assert.match(await p.innerText('#reviewReadout'),/16:20/)
  assert.equal(await p.isVisible('#holdLoss'),false)
  await p.screenshot({path:resolve(out,'clear.png')})
  assert.deepEqual(summary.errors,[])
  console.log('PASS',summary)
}finally{
  await browser.close()
  await writeFile(resolve(out,'live.json'),JSON.stringify(summary,null,2)+'\n')
}
