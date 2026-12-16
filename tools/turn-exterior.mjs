import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
import fs from 'node:fs'

const root=(process.env.OUT||'results/turn-exterior')+'/'
fs.mkdirSync(root,{recursive:true})
const body=fs.readFileSync(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:1152,height:720}})
const log={browser:b.version(),viewport:p.viewportSize(),sha:createHash('sha256').update(body).digest('hex'),errors:[],shots:[]}
p.on('pageerror',e=>log.errors.push(e.message))
try{
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(()=>localStorage.setItem('abyss.single.1','[103,1987,0,[[0,"ocean207-2",0,"manual"]],1194761262]'))
  await p.goto(url)
  await p.click('[data-act=continueBattle]')
  await p.waitForSelector('#map:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.evaluate(()=>{
  window.samples=[]
  const q=sel=>document.querySelector(sel)
  function record(){
   const time=q('#clock').innerText.slice(0,5)
   const row={time,exterior:q('#game').classList.contains('exterior'),paused:!!q('[data-act=pause].active'),
     view:q('#lookDirection').textContent,turn:q('#helmTurn').hidden?'':q('#helmTurn').title,
     order:q('#heading').value,actual:q('#headingVal').innerText,
     gyro:q('.gyro-actual')?.getAttribute('transform'),speed:q('#speedVal').innerText,
     depth:q('#depthVal').innerText,rate:q('[data-rate].active')?.innerText}
   const last=window.samples.at(-1)
   if(!last||['time','order','exterior','paused'].some(key=>last[key]!==row[key]))window.samples.push(row)
   return row
  }
  record()
  window.readHelm=record
  new MutationObserver(record).observe(q('#game'),{subtree:true,childList:true,attributes:true,attributeFilter:['class']})
  })
  async function snap(name){
  const row=await p.evaluate(()=>window.readHelm());log.shots.push({name,...row})
  console.log(name,row)
  await p.screenshot({path:root+name+'.jpg',quality:85})
  }
  const seconds=time=>60*Number(time.slice(0,2))+Number(time.slice(3,5))
  const wait=t=>p.waitForFunction(t=>{
    const [m,s]=document.querySelector('#clock').innerText.slice(0,5).split(':').map(Number)
    return m*60+s>=t
  },t,{timeout:45000})
  async function view(exterior){
    await p.click(exterior?'[data-act=external]':'[data-act=chart]')
    await p.waitForSelector(exterior?'#game.exterior #sea:visible':'#game:not(.exterior) #map:visible')
    await p.mouse.move(1,1)
  }
  assert.ok(await p.isVisible('[data-act=pause].active'))
  await view(true)
  const helm=p.locator('#heading')
  await helm.press('PageUp')
  await helm.press('PageUp')
  await snap('ordered')
  const target=await helm.inputValue()
  assert.ok(+target>60)
  await p.click('[data-act=pause]')
  await p.mouse.move(1,1)
  await wait(4)
  await snap('turn')
  await view(false)
  await snap('chart')
  const afterChart=seconds(await p.innerText('#clock'))
  await wait(afterChart+2)
  await view(true)
  await snap('back')
  const back=seconds(await p.innerText('#clock'))
  await wait(Math.max(15,back+3))
  await p.click('[data-act=pause]')
  await p.mouse.move(1,1)
  await snap('paused')
  const hash=async()=>createHash('sha256').update(await p.screenshot({clip:{x:330,y:130,width:475,height:320}})).digest('hex')
  await p.waitForTimeout(1500)
  log.still=[await hash()]
  await p.waitForTimeout(1400)
  log.still.push(await hash())
  await snap('held')
  log.samples=await p.evaluate(()=>window.samples)
  const rows=log.samples.filter(r=>r.order===target)
  const ticks=[...new Map(rows.map(r=>[r.time,r])).values()]
  const heading=r=>parseFloat(r.gyro.slice(7))
  assert.ok(ticks.length>=9)
  assert.ok(rows.every(r=>r.speed==='9 kn'&&r.depth==='38 m'&&r.rate==='1×'))
  for(const [i,row] of ticks.entries()){
    assert.equal(seconds(row.time),i)
    if(i)assert.ok(heading(row)>heading(ticks[i-1])&&heading(row)-heading(ticks[i-1])<=2.001&&row.turn==='Turning right',JSON.stringify(row))
  }
  assert.deepEqual(log.shots.map(r=>r.exterior),[true,true,false,true,true,true])
  assert.deepEqual(log.shots.map(r=>r.paused),[true,false,false,false,true,true])
  assert.ok(log.shots.every(r=>r.order===target))
  assert.equal(log.shots.at(-1).time,log.shots.at(-2).time)
  assert.equal(log.still[0],log.still[1])
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  fs.writeFileSync(root+'report.json',JSON.stringify(log,null,2));await b.close()
}
