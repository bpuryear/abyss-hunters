// #385. OUT=results/admiralty-helm node tools/admiralty-helm.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {decodeBattle,encodeBattle} from '../single-check.js'
import {chromium} from 'playwright-core'
const out=process.env.OUT||'results/admiralty-helm'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const report={sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
async function play(width,height,scale){
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  const run={width,height,scale}
  report.runs.push(run)
  const use=s=>p.locator(s+':visible').press('Enter'),press=k=>p.keyboard.press(k)
  const tick=ms=>p.clock.fastForward(ms)
  for(const s of ['#newPatrol','[data-act=planner]','[data-mission=drill]','#advancedPlan'])await use(s)
  assert.equal(await p.inputValue('#transitHull'),'')
  await p.fill('#encounterNumber','4')
  await use('#advancedPlan')
  await use('[data-act=launchPlan]')
  await p.waitForSelector('#game.patrolShell')
  await tick(100)
  await press('Space')
  await p.waitForSelector('[data-act=pause].active')
  if(!await p.isVisible('#game.exterior #sea'))await press('v')
  await p.waitForSelector('#game.exterior #sea')
  const read=()=>p.evaluate(()=>({
    clock:document.querySelector('#clock').innerText,
    paused:!!document.querySelector('[data-act=pause].active'),
    orders:Object.fromEntries(['heading','depth','speed'].map(key=>[key,+document.getElementById(key).value]))
  }))
  run.start=await read()
  const orders={...run.start.orders}
  assert.deepEqual(orders,{heading:36,depth:38,speed:9})
  const check=async label=>{
    await tick(300)
    const current=await read()
    assert.deepEqual(current,{clock:run.start.clock,paused:true,orders},label)
    run.steps.push({label,...current})
  }
  run.steps=[]
  const shot=label=>p.screenshot({path:out+'/'+width+'-'+label+'.png'})
  await check('paused')
  await shot('before')
  for(const key of ['heading','depth']){
    const panel='#'+key+'Controls'
    if(report.legacy){
      await use('#'+key+'Edit')
      await press('ArrowRight')
      orders[key]++
      await check(key+' live')
      await shot(key)
      await press('Escape')
    }else{
      await use('#'+key+'Edit')
      const scale=p.locator('#'+key+'Draft')
      const draft=async()=>Number(await scale.getAttribute('aria-valuenow'))
      const r=await scale.locator('svg').boundingBox()
      const bearing=key==='heading'
      await p.mouse.move(r.x+r.width*(bearing ? .94:.3),r.y+r.height*.5)
      await p.mouse.down()
      if(bearing)assert.equal(await draft(),90)
      await p.mouse.move(r.x+r.width*(bearing ? .5:.3),r.y+r.height*(bearing ? .94:.98),{steps:4})
      await p.mouse.up()
      assert.equal(await draft(),bearing?180:220)
      await press('End')
      await press('ArrowRight')
      assert.equal(await draft(),bearing?0:220)
      await press('Home')
      await press('ArrowLeft')
      assert.equal(await draft(),bearing?359:0)
      await p.click(panel+' [data-cancel]')
      await check(key+' pointer and limits cancelled')
      for(const exit of ['Escape','Enter']){
        await use('#'+key+'Edit')
        assert.ok(await p.isVisible(panel+' .draftScale'))
        assert.ok(await p.isHidden('#'+key))
        await press('ArrowRight')
        await check(key+' draft')
        if(exit==='Escape')await shot(key)
        await press(exit)
        if(exit==='Enter')orders[key]++
        assert.ok(await p.isHidden(panel+' .draftScale'))
        await check(key+' '+exit)
      }
    }
  }
  await use('#speedEdit')
  await check('speed open')
  await shot('speed')
  if(report.legacy){
    await press('Home')
    await press('Escape')
  }else{
    assert.equal(await p.evaluate(()=>document.activeElement.id),'bellState')
    await press('Space')
    await check('speed has no default action')
    await p.click('#speedControls [data-bell="0"]')
    assert.equal(await p.inputValue('#speed'),'0')
    if(await p.isVisible('#speedControls [data-bell="0"]'))await press('Escape')
  }
  orders.speed=0
  await check('stop')
  await shot('ordered')
  await press('Escape')
  await use('[data-act=quit]')
  await use('[data-act=leaveBattle]')
  await p.waitForSelector('[data-act=continueBattle]:visible')
  const saved=()=>p.evaluate(()=>localStorage.getItem('abyss.single.1'))
  const raw=await saved()
  const {state,inputs}=decodeBattle(raw)
  run.packet=JSON.parse(raw)
  assert.equal(encodeBattle(state,inputs),raw)
  assert.deepEqual(inputs,[[0,'offshore',0],[0,'heading',37],[0,'depth',39],[0,'speed',0]])
  await p.reload()
  await use('[data-act=continueBattle]')
  await p.waitForSelector('#game.patrolShell')
  run.restored=await read()
  assert.deepEqual(run.restored,{...run.start,orders})
  assert.equal(await saved(),raw)
  console.log(width,run.restored,inputs)
  await p.close()
}
report.legacy=process.env.LEGACY==='1'
try{
  await play(1440,900,120)
  await play(1920,1080,100)
  assert.deepEqual(report.errors,[])
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
