// Validate the local study recorder with scripted misses, never as player data.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
 const p=await browser.newPage()
 p.on('pageerror',err=>console.log(err.message))
 await p.clock.install()
 await p.route('http://localhost/study',r=>r.fulfill({path:'results/trace.html',contentType:'text/html'}))
 await p.goto('http://localhost/study')
 await p.waitForSelector('#start:enabled')
 await p.clock.pauseAt(new Date((await p.evaluate(()=>Date.now()))+10000))
 const {x,y}=await p.locator('canvas').boundingBox()
 for(let i=0;i<8;i++){
   await p.locator('#start').click()
   await p.clock.runFor(2405)
   await p.mouse.move(x+40,y+60)
   await p.clock.runFor(170)
   if(i%2===1)await p.clock.runFor(600)
   await p.mouse.click(x+(i%2?260:329),y+(i%2?280:295))
   await p.clock.runFor(1000)
 }
 const results=await p.evaluate(async()=>await (await fetch(document.getElementById('save').href)).json())
 assert.equal(results.length,8)
 for(const [i,r] of results.entries()){
  assert.equal(r.held,true)
  assert.equal(r.first.error,true)
  assert.equal(r.click.error,false)
  assert.equal(r.first.frame,57)
  assert.equal(r.click.frame,i%2?60:57)
  assert.ok(r.first.ms<r.click.ms)
  assert.equal(r.sha256,results[i<4?0:4].sha256)
 }
 assert.notEqual(results[0].sha256,results[4].sha256)
 console.log('8 scripted misses, corrected clicks, timing and build grouping passed')
}finally{await browser.close()}
