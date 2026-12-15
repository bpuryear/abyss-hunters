import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const body=await readFile('dist/Abyss.html')
console.log(createHash('sha256').update(body).digest('hex'))
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1280,height:720}})
p.on('pageerror',e=>console.log('error',e.message))
await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
const now=new Date('2026-01-01')
await p.clock.install({time:now})
await p.goto('http://localhost/play')
await p.evaluate(()=>document.fonts.ready.then(()=>true))
await p.clock.pauseAt(new Date(+now+60000))
async function click(q){
 const el=p.locator(q+':visible').last()
 const r=await el.boundingBox()
 if(!r) throw Error('Not visible '+q)
 await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
 await p.clock.fastForward(60)
}
const inspect=()=>p.evaluate(()=>{
const panel=document.getElementById('panel')
const box=panel.getBoundingClientRect()
const items=[...panel.querySelectorAll('button,h3,#sailingNote,.planGrid,.planFooter,#convoySheet,#memberReport,#memberHistory')].filter(el=>{
 const r=el.getBoundingClientRect()
 return r.width>0&&(r.top<box.top-1||r.bottom>box.bottom+1||r.x<box.x-1||r.right>box.right+1||el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)
}).map(e=>e.id||e.innerText)
return [panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight,items,panel.innerText.match(/[^\n]*Fjord[^\n]*/g)]
})
await click('[data-act=planner]')
for(const [width,height] of [[1280,720],[1920,1080],[1024,600],[1280,720]]){
 await p.setViewportSize({width,height})
 await p.clock.fastForward(100)
 console.log(width,await inspect())
}
for(const s of ['crossing','drill','ocean']){
 await click('[data-size='+s+']')
 console.log(s,await inspect())
}
for(const n of ['1988','1987']){
 await p.locator('#encounterNumber').fill(n)
 console.log(n,await inspect())
}
await p.screenshot({path:'/tmp/plan110.jpg',quality:78})
await click('[data-act=launchPlan]')
if(!(await p.isVisible('[data-act=pause].active')))await p.keyboard.press('Space')
await p.waitForSelector('#sea:visible',{timeout:10000})
await click('[data-act=chart]')
await click('[data-act=brief]')
console.log('brief',await inspect())
await p.keyboard.press('Escape')
await p.keyboard.press('i')
console.log('convoy',await inspect())
console.log(await p.innerText('#panel'))
}finally{await browser.close()}
