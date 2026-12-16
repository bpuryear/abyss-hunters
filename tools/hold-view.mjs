// BUILD=dist/Abyss.html OUT=results/hold-view node tools/hold-view.mjs [--baseline]
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
import fs from 'node:fs'

const baseline=process.argv.includes('--baseline')
const root=(process.env.OUT||(baseline?'results/hold-base':'results/hold-view'))+'/'
fs.mkdirSync(root,{recursive:true})
const body=fs.readFileSync(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const p=await browser.newPage({viewport:{width:1152,height:720}})
const log={baseline,browser:browser.version(),viewport:p.viewportSize(),sha:createHash('sha256').update(body).digest('hex'),errors:[],shots:[]}
p.on('pageerror',e=>log.errors.push(e.message))
const action=name=>p.locator('[data-act='+name+']:visible')
const wait=t=>p.waitForFunction(t=>{
  const [m,s]=document.querySelector('#clock').innerText.slice(0,5).split(':').map(Number)
  return m*60+s>=t
},t,{timeout:90000})
const modes=async(hold,pin)=>{
  for(const [name,pressed] of [['holdView',hold],['pinCamera',pin]])
    await p.waitForSelector('[data-act='+name+'][aria-pressed="'+pressed+'"]:visible',{timeout:5000})
}
const distance=(a,b)=>Math.abs((a-b+540)%360-180)
async function snap(name){
  await p.mouse.move(1,1)
  const row=await p.evaluate(()=>window.readHelm())
  console.log(name,row)
  log.shots.push({name,...row})
  await p.screenshot({path:root+name+'.jpg',quality:85})
  return row
}
try{
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(()=>localStorage.setItem('abyss.single.1','[103,1987,0,[[0,"ocean207-2",0,"manual"]],1194761262]'))
  await p.goto(url)
  await action('continueBattle').click()
  await p.waitForSelector('#map:visible')
  await p.waitForSelector('[data-act=pause].active')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await action('external').click()
  await p.waitForSelector('#game.exterior #viewRibbon b:visible')
  const helm=p.locator('#heading')
  await helm.press('PageUp')
  await helm.press('PageUp')
  assert.equal(await helm.inputValue(),'108')
  if(!baseline){
    await modes(false,false)
    await action('holdView').click()
    await modes(true,false)
  }
  await p.evaluate(()=>{
    const q=sel=>document.querySelector(sel)
    window.samples=[]
    window.readHelm=()=>{
      const [m,s]=q('#clock').innerText.slice(0,5).split(':').map(Number)
      const row={time:m*60+s,paused:!!q('[data-act=pause].active'),
        view:parseFloat(q('#viewRibbon b').textContent),
        heading:parseFloat(q('.gyro-actual').getAttribute('transform').slice(7)),
        orders:['heading','speed','depth'].map(id=>q('#'+id).value),
        rate:q('[data-rate].active').innerText,
        hold:q('[data-act=holdView]')?.getAttribute('aria-pressed')}
      const last=window.samples.at(-1)
      if(!last||JSON.stringify(last)!==JSON.stringify(row))window.samples.push(row)
      return row
    }
    window.observer=new MutationObserver(window.readHelm)
    window.observer.observe(q('#game'),{subtree:true,childList:true,attributes:true,attributeFilter:['class','aria-pressed','transform']})
  })
  const start=await snap('initial')
  await action('pause').click()
  await p.mouse.move(1,1)
  await wait(6)
  const mid=await snap('mid')
  await wait(12)
  await action('pause').click()
  await p.waitForSelector('[data-act=pause].active')
  const end=await snap('end')
  log.samples=await p.evaluate(()=>{window.observer.disconnect();return window.samples})
  log.turn=distance(end.heading,start.heading)
  const offsets=log.samples.map(r=>(r.view-start.view+540)%360-180)
  log.range=Math.max(...offsets)-Math.min(...offsets)
  assert.ok(start.paused&&!mid.paused&&end.paused)
  assert.ok(start.time===0&&mid.time>=6&&mid.time<end.time&&end.time>=12)
  assert.ok(log.turn>=12&&Number.isFinite(log.range))
  for(const row of log.samples){
    assert.equal(row.rate,'1×')
    assert.deepEqual(row.orders,['108','9','38'])
    if(!baseline)assert.equal(row.hold,'true')
  }
  if(!baseline){
    assert.ok(log.range<=1,'Compass varied by '+log.range+'°')
    await p.keyboard.press('Shift+g')
    await modes(false,false)
    const released=await snap('released')
    assert.ok(distance(end.view,released.view)<=1)
    await p.keyboard.press('Shift+g')
    await modes(true,false)
    await p.keyboard.press('g')
    await modes(false,true)
    await action('pause').click()
    await wait(end.time+6)
    await action('pause').click()
    const pinned=await snap('pinned')
    assert.ok(pinned.paused&&distance(end.heading,pinned.heading)>5)
    await action('holdView').click()
    await modes(true,false)
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
    const rejoined=await snap('rejoined')
    assert.ok(distance(pinned.view,rejoined.view)<=1)
    await p.keyboard.press('v')
    await p.waitForSelector('#game:not(.exterior) #map:visible')
    await p.keyboard.press('v')
    await p.waitForSelector('#game.exterior #viewRibbon b:visible')
    await modes(true,false)
    const back=await snap('back')
    assert.ok(back.paused&&back.time===pinned.time)
    assert.deepEqual(back.orders,start.orders)
    assert.ok(distance(rejoined.view,back.view)<=1)
    await p.keyboard.press('Shift+g')
    await modes(false,false)
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  fs.writeFileSync(root+'report.json',JSON.stringify(log,null,2))
  await browser.close()
}
