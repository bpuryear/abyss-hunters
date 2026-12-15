import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const baseline=process.env.BASELINE==='1'
const output=process.env.OUT||('/tmp/orders111-'+(baseline?'old':'new'))
await mkdir(output,{recursive:true})
const errors=[]
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const body=await readFile(process.env.BUILD || (baseline?'../Abyss-0.110.0.html':'dist/Abyss.html'))
console.log(createHash('sha256').update(body).digest('hex'))
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1280,height:720}})
p.on('pageerror',e=>errors.push(e.message))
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
const checks=[]
async function check(label,selector,north,outer){
 const text=await p.innerText(selector)
 await p.screenshot({path:resolve(output,label+'.jpg'),quality:87})
 const [x,y,clipped]=await inspect()
 const matches=(route,seconds)=>new RegExp('\\b'+route+'\\b(?:(?!\\b(?:North|Outer)\\b)[^.;]){0,46}?\\b'+seconds+'\\s*(?:uninterrupted\\s+)?s(?:ec(?:onds?)?)?\\b','i').test(text)
 const ok=matches('North',north)&&matches('Outer',outer)&&!matches('North',outer)&&!matches('Outer',north)
 console.log(label,{x,y,clipped,ok},text)
 assert.deepEqual([x,y,clipped],[0,0,[]],label+' layout')
 checks.push(ok)
}
for(const [seed,north,outer] of [[1,12,210],[2,210,12]]){
 await p.locator('#encounterNumber').fill(String(seed))
 await p.clock.fastForward(100)
 await check('planner-'+seed,'#sailingNote',north,outer)
}
await click('[data-act=launchPlan]')
if(!(await p.isVisible('[data-act=pause].active')))await p.keyboard.press('Space')
await p.waitForSelector('#sea:visible',{timeout:10000})
await click('[data-act=chart]')
await click('[data-act=brief]')
await check('brief-2','#panel',210,12)
assert.deepEqual(errors,[])
assert.deepEqual(checks,Array(3).fill(!baseline),'North / Outer orders')
}finally{await browser.close()}
