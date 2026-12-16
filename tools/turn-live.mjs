import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
import fs from 'node:fs'

const root=(process.env.OUT||'results/turn-live')+'/'
fs.mkdirSync(root,{recursive:true})
const body=fs.readFileSync('dist/Abyss.html'),url='http://localhost/play'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:1152,height:720}})
const log={sha:createHash('sha256').update(body).digest('hex'),errors:[],shots:[]}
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
   const row={time,turn:q('#helmTurn').hidden?'':q('#helmTurn').title,
     order:q('#heading').value,actual:q('#headingVal').innerText,
     gyro:q('.gyro-actual')?.getAttribute('transform'),speed:q('#speedVal').innerText,
     depth:q('#depthVal').innerText,rate:q('[data-rate].active')?.innerText}
   const last=window.samples.at(-1)
   if(last?.time!==row.time||last?.order!==row.order)window.samples.push(row)
  }
  record()
  new MutationObserver(record).observe(q('#game'),{subtree:true,childList:true})
  })
  async function snap(name){
  const row=await p.evaluate(()=>window.samples.at(-1));log.shots.push({name,...row})
  console.log(name,row)
  await p.screenshot({path:root+name+'.jpg',quality:85})
  }
  const wait=t=>p.waitForFunction(t=>+document.querySelector('#clock').innerText.slice(3,5)>=t,t,{timeout:45000})
  const helm=p.locator('#heading')
  await helm.press('PageUp')
  await helm.press('PageUp')
  await snap('ordered')
  if(await p.isVisible('[data-act=pause].active'))await p.click('[data-act=pause]')
  await wait(6)
  await helm.press('Home')
  await snap('reversed')
  await wait(9)
  await snap('momentum')
  await wait(16)
  await p.click('[data-act=pause]')
  await snap('return')
  log.samples=await p.evaluate(()=>window.samples)
  console.table(log.samples)
  const reverse=log.samples.findIndex(row=>row.order==='0'&&row.turn==='Turning right')
  assert.ok(reverse>0)
  assert.ok(log.samples.slice(reverse+1).some(row=>row.order==='0'&&row.turn==='Turning left'))
  assert.ok(log.samples.every(row=>row.speed==='9 kn'&&row.depth==='38 m'))
  assert.deepEqual(log.errors,[])
}finally{
  fs.writeFileSync(root+'report.json',JSON.stringify(log,null,2));await b.close()
}
