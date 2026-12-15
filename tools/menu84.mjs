import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'/usr/bin/chromium'})
const p=await b.newPage({viewport:{width:1280,height:720}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.route('**/*',r=>r.request().url()==='http://localhost/standalone'?r.fulfill({path:'dist/Abyss.html',contentType:'text/html'}):r.abort())
await p.goto('http://localhost/standalone',{waitUntil:'networkidle'})
await p.evaluate(()=>document.fonts.ready)
await p.screenshot({path:'results/home84.png'})
await p.keyboard.press('ArrowDown')
assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'quickCrossing')
await p.keyboard.press('ArrowUp')
await p.keyboard.press('ArrowRight')
assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'planner')
await p.keyboard.press('ArrowDown')
assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'quickCrossing')
for(const m of await p.locator('nav button:visible').all()){
 await m.hover()
 assert.equal(await p.innerText('#menuHint'),await m.getAttribute('data-hint'))
}
await p.evaluate(()=>document.querySelectorAll("nav button").forEach(m=>m.hidden=false))
for(const [width,height] of [[1280,720],[1440,900],[1920,1080],[1024,600],[1366,768],[2560,1080]]){
 await p.setViewportSize({width,height})
 const [top,gap]=await p.evaluate(()=>[document.querySelector('.title').getBoundingClientRect().top,document.querySelector('footer').getBoundingClientRect().top-document.querySelector('#menuHint').getBoundingClientRect().bottom])
 console.log({width,height,top,gap})
 assert.ok(top>=0&&gap>0)
}
await p.reload()
await p.keyboard.press('ArrowRight')
await p.keyboard.press('Enter')
await p.waitForSelector('#planner:visible')
assert.deepEqual(errors,[])
await b.close()
