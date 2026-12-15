// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/crews69')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=1280,height=720
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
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
const headers=()=>p.evaluate(()=>['mainStatus','supportTitle','supportStatus'].map(id=>document.getElementById(id).textContent))
const original=await headers()
await click('compareCrews')
await tick(100)
await p.waitForSelector('#panel[open] #damageSheet[data-deck=main][data-ready=true]')
const choice=p.locator('#pairSupport')
for(const [name,value] of [['Stand by','-1'],['Workshop','0'],['Quarters','1'],['Stores','2']]){
  if(value!=='-1')await choice.selectOption(value)
  await p.mouse.move(1,1)
  await tick(160)
  assert.equal(await choice.inputValue(),value)
  assert.ok((await choice.locator('option:checked').textContent()).includes(name))
  assert.equal(await time(),'01:15')
  assert.ok(await paused())
  assert.deepEqual(await headers(),original,'Preview changed assignments')
  const detail=await p.evaluate(()=>{
    const panel=document.querySelector('#panel'),sheet=document.querySelector('#damageSheet')
    const controls=[...sheet.querySelectorAll('.sheetForecast button,select')].filter(el=>el.getClientRects().length).map(el=>{
      const r=el.getBoundingClientRect()
      return {label:el.id||el.innerText,disabled:el.disabled,y:r.y,visible:r.y>=0&&r.bottom<=innerHeight&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
    })
    return {projection:sheet.querySelector('.sheetForecast').innerText,controls,overflow:panel.scrollHeight-panel.clientHeight}
  })
  if(process.env.STRICT==='1'){
    assert.equal(detail.overflow,0)
    assert.ok(detail.controls.every(c=>c.visible))
    const expected={Workshop:'Next · Quarters · No time for Stores',Quarters:'Next · Workshop or Stores',Stores:'Next · Quarters · No time for Workshop'}
    if(expected[name])assert.ok(detail.projection.includes(expected[name]),detail.projection)
    if(name==='Workshop')assert.match(detail.projection,/2 kits · Kit ready 02:00/)
  }
  const file=name.toLowerCase().replace(' ','-')+'.png'
  const png=await p.screenshot({path:resolve(out,file)})
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[width,height])
  summary.steps.push({name,file,clock:await time(),...detail})
  console.log(name,detail.overflow,detail.controls.filter(c=>!c.visible),detail.projection)
}
await key('Escape')
await tick(80)
assert.ok(await p.isHidden('#panel')&&await paused())
assert.deepEqual(await headers(),original)
assert.deepEqual(summary.errors,[])
}finally{
  await b.close()
  await writeFile(resolve(out,'crews.json'),JSON.stringify(summary,null,2)+'\n')
}
