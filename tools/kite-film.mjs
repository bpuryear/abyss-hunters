// Capture each simulation pose from the offline game. Encode at 10 fps.
import {chromium} from 'playwright-core'
import {readFile,mkdir} from 'node:fs/promises'
import {captainKey} from '../captain-save.js'
import assert from 'node:assert/strict'

const out=process.env.OUT||'results/kite-live',url='http://localhost/play'
const raw=(await readFile(out+'/before.json','utf8')).trim()
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out+'/frames',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
try{
  const p=await browser.newPage({offline:true,viewport:{width:1440,height:900},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({quality:'high',scale:120,muted:true,reduceMotion:false})}]}
  ]}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=selector=>p.locator(selector+':visible').press('Enter')
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  await use('#continueCareer')
  await use('[data-act=viewFlight]')
  await p.waitForSelector('#game.exterior #sea:visible')
  await p.clock.fastForward(100)
  await use('[data-act=pause]')
  for(let i=0;i<120;i++){
    await p.clock.fastForward(100)
    await p.screenshot({path:out+'/frames/'+i+'.jpg',quality:93})
    if(i%10===0)console.log(i,await p.innerText('#clock'))
  }
  assert.match(await p.innerText('#clock'),/02:4[34]/)
  for(let i=0;i<18;i++)await p.clock.fastForward(1000)
  await p.clock.fastForward(100)
  assert.equal(await p.getAttribute('#watch','data-mode'),'own')
  assert.match(await p.innerText('#crewCall'),/Helicopter departed/)
  await p.screenshot({path:out+'/departed.jpg'})
  assert.deepEqual(errors,[])
}finally{await browser.close()}
