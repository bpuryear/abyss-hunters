import {chromium} from 'playwright-core'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
await mkdir('results',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
const p=await browser.newPage({viewport:{width:1280,height:800}})
p.on('pageerror',e=>{console.error(e);process.exitCode=1})
await p.goto(process.env.URL||'http://localhost:3000',{waitUntil:'networkidle'})
const click=a=>p.locator('[data-act='+a+']').first().click()
const wait=async name=>{
  await p.waitForSelector('#panel[open],#hint:text("PAUSED")',{timeout:55000})
  console.log(name,await p.locator('#clock').innerText(),await p.locator('#history div').first().innerText())
  await p.screenshot({path:'results/'+name+'.png'})
}
async function set(id,value){
  const slider=p.locator('#'+id)
  await slider.press('Home')
  for(let i=0;i<value;i++)await slider.press('ArrowRight')
}
await click('start')
await p.locator('[data-rate="32"]').click()
await wait('survey')
await click('course')
await click('pause')
await wait('approach')
await set('speed',6)
await click('course')
await click('pause')
await wait('recovery')
if(process.env.RESCUE){
  await click('divert')
  await set('depth',20)
  await set('speed',4)
  await click('pause')
  await p.waitForTimeout(3500)
  await click('pause')
  await click('course')
  await set('speed',22)
  await click('pause')
  await wait('raft')
  await set('speed',0)
  assert.match(await p.locator('#estimate').innerText(),/on station/i)
  await set('depth',0)
  await click('pause')
  await wait('aboard')
  assert.match(await p.locator('#objective').innerText(),/six aboard/i)
}
await click('course')
await set('depth',20)
await set('speed',22)
await click('pause')
await wait('end')
assert.match(await p.locator('#panel').innerText(),/patrol complete/i)
if(process.env.RESCUE)assert.match(await p.locator('#panel').innerText(),/6 returned/i)
}finally{await browser.close()}
