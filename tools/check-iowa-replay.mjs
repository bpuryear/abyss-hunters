// node tools/check-iowa-replay.mjs /tmp/Iowa.html /tmp/iowa-evidence
import {chromium} from 'playwright-core'
import {mkdir,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const [, ,file='Iowa.html',out='/tmp/iowa-evidence']=process.argv
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1440,height:900},offline:true})
  const errors=[]
  page.setDefaultTimeout(180000)
  page.on('pageerror',error=>errors.push(error.message))
  const url='http://localhost/Iowa.html',body=await readFile(file)
  await page.route('**/*',r=>{
    if(r.request().url()===url)return r.fulfill({body,contentType:'text/html'})
    errors.push(r.request().url())
    return r.abort()
  })
  page.on('pageerror',error=>console.error(error.message))
  await page.goto(url)
  const click=id=>page.locator('#'+id).click()
  async function check(clock,event){
    await page.waitForFunction(text=>document.querySelector('output').value===text,'00:'+clock)
    assert.match(await page.innerText('#log'),event)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight))
    assert.deepEqual(errors,[])
  }
  async function shot(name){
    await page.screenshot({path:out+'/'+name+'.jpg',quality:92})
    const image=await page.screenshot({clip:await page.locator('canvas').boundingBox()})
    console.log(name,await page.innerText('#stamp'),await page.innerText('#log'))
    return image
  }
  await check('12.128',/fires at Sable/)
  const first=await shot('sable')
  await click('end')
  await check('15.100',/hit Sable/)
  await shot('result')
  await click('two')
  await check('50.100',/hit Tern/)
  await click('peak')
  await check('47.128',/fires at Tern/)
  const other=await shot('tern')
  await click('flip')
  await check('47.128',/fires at Tern/)
  assert.ok(!other.equals(await shot('reverse')))
  await click('one')
  await check('12.128',/fires at Sable/)
  assert.ok(first.equals(await shot('return')),'first frame changed after seeking')
  await click('start')
  await check('08.000',/challenges Sable/)
  await click('play')
  await page.waitForFunction(()=>document.querySelector('#time').valueAsNumber>0)
  await click('play')
  assert.equal(await page.innerText('#play'),'Play')
  await page.setViewportSize({width:390,height:844})
  await click('two')
  await click('peak')
  await check('47.128',/fires at Tern/)
  const phone=await shot('phone')
  await page.locator('main').press('ArrowUp')
  const up=await shot('phone-up')
  assert.ok(!phone.equals(up),'keyboard rotation did not move the camera')
  await click('in')
  assert.ok(!up.equals(await shot('phone-zoom')),'zoom did not change the view')
  await click('home')
  assert.ok(phone.equals(await shot('phone-reset')),'reset did not restore the view')
  await page.setViewportSize({width:667,height:375})
  await shot('landscape')
  await check('47.128',/fires at Tern/)
  assert.deepEqual(errors,[])
}finally{
  await browser.close()
}
