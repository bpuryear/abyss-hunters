import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {readFile} from 'node:fs/promises'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
 const page=await browser.newPage({viewport:{width:1200,height:800},offline:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.setContent(await readFile(process.argv[2],'utf8'))
 await page.waitForSelector('button',{timeout:4000})
 for(const [i,coord] of ['63.65','6.00','69.00','37.00'].entries()){
  const button=page.locator('button').nth(i)
  await button.click()
  const canvas=page.locator('canvas')
  const center=await page.innerText('output')
  assert.ok(center.includes(coord))
  await canvas.hover({position:{x:100,y:200}})
  assert.notEqual(await page.innerText('output'),center)
  const mismatch=Number(await canvas.getAttribute('data-conflicts'))
  console.log(await button.innerText(),center.replaceAll('\n',' '),mismatch)
  assert.ok(mismatch>0&&mismatch<720*520*.1)
  const toggle=page.locator('input').last()
  const before=await canvas.screenshot()
  await toggle.check()
  assert.ok(!before.equals(await canvas.screenshot()))
  await toggle.uncheck()
  if(process.argv[3])await page.screenshot({path:process.argv[3]+'/'+i+'.png'})
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
