// Upgrade a real 0.186 checkpoint in-place on the same browser origin.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const old=await readFile('../Abyss-0.186.0.html'),current=await readFile('dist/Abyss.html')
let body=old
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1440,height:900}})
  const errors=[],url='http://localhost/play'
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const click=key=>p.click('[data-act='+key+']:visible')
  const journal=()=>p.evaluate(()=>localStorage.getItem('abyss.single.1'))
  await p.goto(url)
  await click('ocean')
  await p.waitForSelector('#sea:visible')
  if(!await p.isVisible('[data-act=pause].active'))await p.keyboard.press('Space')
  await click('menu')
  await click('saveBattle')
  await p.getByRole('heading',{name:'Battle saved'}).waitFor()
  const original=await journal()
  assert.ok(original)
  body=current
  await p.reload()
  await click('continueBattle')
  assert.ok(await p.isVisible('[data-act=pause].active'))
  assert.equal(await journal(),original)
  assert.ok(await p.isHidden('#measureLength'))
  await click('measure')
  const map=p.locator('#map')
  for(const x of [260,540])await map.click({position:{x,y:310}})
  assert.match(await p.innerText('#measureLength'),/km/)
  await click('menu')
  await click('restart')
  await click('replay')
  await p.waitForSelector('#sea:visible')
  await p.keyboard.press('v')
  await p.waitForSelector('[data-act=measure]:visible')
  assert.ok(await p.isHidden('#measureLength'))
  assert.equal(await p.getAttribute('[data-act=measure]','aria-pressed'),'false')
  assert.equal(await journal(),original)
  assert.deepEqual(errors,[])
  console.log('Continued 0.186 save, restarted without a line, retained original journal.')
}finally{
  await browser.close()
}
