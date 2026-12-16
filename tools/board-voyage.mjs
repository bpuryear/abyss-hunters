import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play',key='abyss.breakwater.1.1'
const out=process.env.OUT||'results/board-voyage'
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
const c=await b.newContext({viewport:{width:1280,height:720}}),rec={hash:createHash('sha256').update(body).digest('hex'),errors:[],steps:[]}
await c.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
async function init(){
 const p=await c.newPage()
 p.setDefaultTimeout(30000)
 p.on('pageerror',e=>rec.errors.push(e.message))
 await p.goto(url)
 return p
}
async function save(p,name){
 const state=await p.evaluate(key=>{const q=s=>document.querySelector(s),f=document.activeElement
 return {title:q('#panel[open] h2')?.innerText,focus:f.id||f.dataset.act||f.dataset.sail||f.tagName,focusVisible:f.matches(':focus-visible'),inside:!!f.closest('#panel'),time:q('#panel[open] #elapsed')?.innerText,msg:q('#panel[open] #saved')?.innerText,keys:Object.keys(localStorage),raw:localStorage.getItem(key)}},key)
 const {raw,...rest}=state
 rec.steps.push({name,...rest,raw})
 console.log(name,rest.title,rest.focus,rest.time,rest.msg,JSON.parse(raw)?.voyage,rest.keys)
 return raw
}
const act=(p,a)=>p.locator('[data-act='+a+']:visible').press('Enter')
const sail=(p,a)=>p.click('[data-sail="'+a+'"]')
async function enter(p){
 if(await p.isVisible('#referenceMenu'))await p.locator('#referenceMenu').press('Enter')
 await act(p,'periods')
 await p.click('[data-region="1"]')
 await act(p,'enterPeriod')
}
async function depart(p){
 await p.click('[data-pick="0"]')
 await p.check('#sailRoute')
 await p.click('[data-voyage="0"]')
}
async function move(p,n){
 await sail(p,32)
 await p.waitForTimeout(n)
 await sail(p,0)
}
try{
const a=await init()
await enter(a)
const original=await save(a,'first')
await depart(a)
await save(a,'start')
await move(a,650)
const at=await save(a,'advanced')
await a.keyboard.press('Escape')
await a.waitForSelector('#panel',{state:'hidden'})
assert.equal(await save(a,'exit'),at)
await enter(a)
assert.equal(await save(a,'resumed'),at)
await sail(a,'back')
assert.equal(await save(a,'cancelled'),original)
await a.keyboard.press('Escape')
await enter(a)
assert.equal(await save(a,'reopened'),original)
await depart(a)
const d=await init()
await enter(d)
await save(d,'second')
await move(a,1250)
const latest=await save(a,'current')
await move(d,450)
assert.notEqual(JSON.parse(latest).voyage.elapsed,0)
assert.equal(await save(d,'stale pause'),latest)
await d.screenshot({path:out+'/stale.jpg'})
await sail(d,'back')
assert.equal(await save(d,'stale cancel'),latest)
assert.equal(rec.steps.at(-1).focus,'reloadBoard')
await act(d,'reloadBoard')
assert.equal(await save(d,'reload'),latest)
await move(a,450)
const last=await save(a,'later')
await d.keyboard.press('Escape')
assert.equal(await save(d,'stale Escape'),last)
await d.screenshot({path:out+'/escape.jpg'})
assert.equal(rec.steps.at(-1).focus,'reloadBoard')
await d.keyboard.press('Enter')
await d.waitForSelector('#panel[open] #elapsed')
assert.equal(await save(d,'reentry'),last)
assert.equal(rec.steps.at(-1).time,rec.steps.find(s=>s.name==='later').time)
await sail(d,'back')
assert.equal(await save(d,'valid cancel'),original)
await a.reload()
assert.equal(await save(a,'pagehide'),original)
await enter(a)
assert.equal(await save(a,'final'),original)
assert.deepEqual(rec.errors,[])
assert.match(rec.steps.find(s=>s.name==='stale pause').msg,/another tab|changed|reload|newer/i)
rec.passed=true
} finally {await writeFile(out+'/report.json',JSON.stringify(rec,null,2));await b.close()}
