import {chromium} from 'playwright-core'
import assert from "node:assert/strict"
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const file=n=>fileURLToPath(new URL(n,import.meta.url))
const out=process.env.OUT||file("../docs/evidence/core65/")
const body=await readFile(process.env.BUILD||file('../dist/Abyss.html'))
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:["--disable-accelerated-2d-canvas",'--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
const baseline=summary.baseline=process.env.BASELINE==="1"
for(const [width,height] of [[1280,720],[1440,900]]){
const p=await b.newPage({viewport:{width,height}})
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
async function openDamage(compare){
  if(compare){
    assert.ok(await p.isVisible('#hint [data-act=compareCrews]'))
    await click('compareCrews')
  }else await key('d')
  await tick(80)
  await p.waitForSelector('#panel[open] #damageSheet[data-deck=main][data-ready=true]')
  await tick(80)
}
await p.screenshot({path:out+'/breach-'+width+'.png'})
await openDamage(!baseline)
const choice=p.locator('#pairSupport')
const samples=[]
const result={width,height,samples}
summary.steps.push(result)
for(const [name,value] of [['before','-1'],['workshop','0'],['quarters','1'],['standby','-1']]){
  if(name!=='before')await choice.selectOption(value)
  await p.mouse.move(1,1)
  await tick(160)
  assert.equal(await choice.inputValue(),value)
  const box=await choice.boundingBox()
  assert.ok(box&&box.y>=0&&box.y+box.height<=height,'Selector clipped')
  const projection=await p.innerText('#damageSheet .sheetForecast')
  if(!baseline&&name==='workshop')assert.match(projection,/Peak 5% at 01:45/)
  const shift=box.y-(samples[0]?.box.y??box.y)
  samples.push({name,box,shift,projection})
  console.log(width,name,box.y,shift)
  if(name==='before'||name==='workshop')await p.screenshot({path:out+'/steady-'+width+'-'+name+'.png'})
}
const ys=samples.map(s=>s.box.y)
result.maxShift=Math.max(...ys)-Math.min(...ys)
await key('Escape')
await tick(80)
assert.ok(await p.isHidden('#panel')&&await paused())
await click('declinePatch')
await tick(80)
assert.ok(await p.isHidden('[data-act=declinePatch]'))
await openDamage(false)
result.skipped=await p.innerText('#damageSheet')
result.patchSaved=/Patch saved/i.test(result.skipped)
assert.equal(await time(),'01:15')
assert.ok(await p.isHidden('#damageSheet [data-detail=patch]'))
console.log(width,'max movement',result.maxShift,'Patch saved',result.patchSaved)
await p.close()
}
assert.deepEqual(summary.errors,[])
if(!baseline)for(const result of summary.steps){
  assert.ok(result.maxShift<=1,result.width+' selector moved '+result.maxShift+' px')
  assert.ok(result.patchSaved,result.width+' missing Patch saved after skip')
}
}finally{
  await b.close()
  await writeFile(out+'/steady.json',JSON.stringify(summary,null,2)+'\n')
}
