import {chromium} from 'playwright-core'
import assert from "node:assert/strict"
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const file=n=>fileURLToPath(new URL(n,import.meta.url))
const out=process.env.OUT||file("../docs/evidence/core64/")
const body=await readFile(process.env.BUILD||file('../dist/Abyss.html'))
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:["--disable-accelerated-2d-canvas",'--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
const p=await b.newPage({viewport:{width:1280,height:720}})
p.setDefaultTimeout(30000)
p.on('pageerror',e=>summary.errors.push(e.message))
await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
const now=new Date('2026-01-01')
await p.clock.install({time:now})
await p.goto('http://localhost/play')
await p.evaluate(()=>document.fonts.ready.then(()=>true))
await p.clock.pauseAt(new Date(+now+60000))
const tick=ms=>p.clock.fastForward(ms)
const key=k=>p.keyboard.press(k)
const click=async act=>{
const el=p.locator('[data-act="'+act+'"]:visible').last()
await el.evaluate(e=>e.scrollIntoView({block:'nearest'}))
const r=await el.boundingBox()
if(!r)throw Error('Hidden '+act)
await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
}
const time=async()=> (await p.innerText('#clock')).slice(0,5)
const paused=()=>p.isVisible('[data-act=pause].active')
const headers=()=>p.evaluate(()=>['mainStatus','supportTitle','supportStatus'].map(id=>document.getElementById(id).textContent))
async function shot(name){
  await p.mouse.move(1,1)
  await tick(80)
  const sheet=p.locator('#panel[open] #damageSheet')
  const info={name,time:await time(),headers:await headers(),sheet:await sheet.count()?await sheet.innerText():null}
  summary.steps.push(info)
  console.log(name,info.time,info.headers)
  await p.screenshot({path:out+'/'+name+'.png'})
}
async function damage(){
  await key('d')
  await tick(80)
  await p.waitForSelector('#panel[open] #damageSheet[data-deck=main][data-ready=true]')
  await tick(80)
}
const choice=p.locator('#pairSupport')
async function draft(){
  await damage()
  assert.equal(await choice.inputValue(),'-1')
  assert.deepEqual(await choice.locator('option').evaluateAll(options=>options.map(o=>o.value).sort()),['-1','0','1','2'])
  await choice.selectOption('0')
  await tick(60)
  assert.equal(await choice.inputValue(),'0')
  assert.match(await choice.locator('option:checked').textContent(),/Workshop/i)
  assert.deepEqual(await headers(),ready)
}
function checkJobs([main,title,status],elapsed){
  assert.match(main,new RegExp('Patch '+(30-elapsed)+'s','i'))
  assert.match(title,/Workshop/i)
  assert.match(status,new RegExp((45-elapsed)+'s left .*Crew '+(60-elapsed)+'s','i'))
}
await click('single')
await key('Space')
await p.waitForSelector('#sea:visible')
await click('chart')
for(let n=0;n<8&&await time()<'01:15';n++){
  const before=await time()
  await key('n')
  for(let k=0;k<20&&!await paused();k++)await tick(1000)
  assert.ok(await paused()&&await time()>before,'Next event failed at '+before)
}
assert.equal(await time(),'01:15')
const ready=await headers()
assert.match(ready[0],/Ready/i)
assert.match(ready[1],/available/i)
await draft()
await shot('pair-draft')
await key('Escape')
await tick(80)
assert.ok(await p.isHidden('#panel')&&await paused())
assert.deepEqual(await headers(),ready,'Closing a preview assigned a crew')
assert.equal(await time(),'01:15')
await draft()
const patch=p.locator('#damageSheet [data-detail=patch]')
assert.ok(await patch.isEnabled())
const box=await patch.boundingBox()
assert.ok(box&&box.y>=0&&box.y+box.height<=720,'Patch button clipped')
await p.mouse.click(box.x+box.width/2,box.y+box.height/2)
await tick(80)
if(await p.isVisible('#damageSheet'))await key('Escape')
await shot('pair-assigned')
checkJobs(await headers(),0)
assert.ok(await paused())
assert.equal(await time(),'01:15')
await damage()
await shot('pair-result')
assert.match(await p.innerText('#damageSheet'),/1 kit left/i)
if(process.env.STRICT==='1'){
  const current=await p.locator('.detailRow').filter({hasText:'Current orders'}).first().innerText()
  assert.match(current,/2 kits · Kit ready 02:00/)
  summary.steps.at(-1).current=current
}
await key('Escape')
await tick(80)
await key('Space')
for(let i=0;i<10;i++)await tick(1000)
await key('Space')
await tick(80)
assert.equal(await time(),'01:25')
const progress=await headers()
checkJobs(progress,10)
await key('Escape')
await click('quit')
await click('leaveBattle')
await p.waitForSelector('#home [data-act=continueBattle]:visible')
await p.reload()
await click('continueBattle')
assert.ok(await paused()&&await p.isVisible('#map'))
assert.equal(await time(),'01:25')
assert.deepEqual(await headers(),progress,'Reload changed crew progress')
await damage()
await shot('pair-restored')
assert.match(await p.innerText('#damageSheet'),/1 kit left/i)
if(process.env.STRICT==='1'){
  const current=await p.locator('.detailRow').filter({hasText:'Current orders'}).first().innerText()
  assert.match(current,/2 kits · Kit ready 02:00/)
  summary.steps.at(-1).current=current
}
assert.deepEqual(summary.errors,[])
}finally{
  await b.close()
  await writeFile(out+'/pair.json',JSON.stringify(summary,null,2)+'\n')
}
