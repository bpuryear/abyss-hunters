// BUILD=dist/Abyss.html OUT=/tmp/convoy-waypoint node tools/convoy-waypoint.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import {encodeBattle,decodeBattle} from '../single-check.js'

// --crossing starts the training journal on West. The default replays
// Broken convoy with 30 seconds to book the pilot.
const crossing=process.argv.includes('--crossing')
const state=crossing?startEncounter(145,true,0,true,'crossing'):startEncounter(8,false,2,true,'kelda155','auto')
const start=crossing?'00:00':'03:30',eta=crossing?'15:18':'10:45'
while(!crossing&&!state.result&&state.time<210)step(state)
const raw=encodeBattle(state,[crossing?[0,'crossing',1]:[0,'kelda155',4,'auto']])
const restored=decodeBattle(raw).state
assert.equal(restored.time,crossing?0:210)
assert.ok(restored.battle.guided)
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||(crossing?'results/crossing-waypoint':'results/convoy-waypoint'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const viewport={width:Number(process.env.WIDTH||960),height:600}
const report={raw,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),viewport,scale:120,steps:[],errors:[]}
try{
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(({raw,scale})=>{
    localStorage.setItem('options',JSON.stringify({scale}))
    localStorage.setItem('abyss.single.1',raw)
  },{raw,scale:report.scale})
  const act=name=>p.click('[data-act='+name+']:visible')
  const paused='[data-act=pause].active'
  const escape=()=>p.keyboard.press('Escape')
  const shot=async name=>{
    await p.mouse.move(1,1)
    await p.screenshot({path:out+'/'+name+'.jpg',quality:90})
    const step=await p.evaluate(()=>({
      clock:document.querySelector('#clock').innerText,
      task:document.querySelector('#patrolTaskNow').innerText,
      focus:document.activeElement.dataset.act||document.activeElement.id,
      panel:document.querySelector('#panel[open]')?.innerText,
      paused:!!document.querySelector('[data-act=pause].active')
    }))
    report.steps.push({name,...step})
    console.log(name,step.clock,step.focus)
  }
  const tools=async()=>{
    if(await p.isVisible('#patrolDesk'))await escape()
    await p.click('#stationsToggle')
    await p.getByText('Chart tools',{exact:true}).click()
    await p.waitForSelector('[data-act=waypoint]:visible')
  }
  const orders=()=>p.click('#patrolTaskNow')
  const preview=async()=>{
    await tools()
    await act('waypoint')
    // A deliberately long detour should warn before committing.
    await p.mouse.click(viewport.width/2-225,250)
    await p.waitForSelector('#detourPreview')
    assert.match(await p.innerText('#routeAlert'),/No full hold/)
    assert.ok((await p.innerText('#detourPreview')).includes('Paused at '+start))
    assert.equal(await p.isVisible('#clock'),false)
    const key=await p.locator('#hint').boundingBox()
    assert.ok(await p.locator('#hint').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'track key text overflows')
    for(const selector of ['#panel','#top .stations','#helm']){
      const r=await p.locator(selector).boundingBox()
      assert.ok(key.x+key.width<=r.x||r.x+r.width<=key.x||
        key.y+key.height<=r.y||r.y+r.height<=key.y,selector+' covers the track key '+JSON.stringify({r,key}))
    }
  }
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  if(!await p.isVisible('[data-act=continueBattle]'))await p.click('#chooseSave')
  await act('continueBattle')
  await p.waitForSelector('#map:visible')
  await shot('start')
  assert.equal(await p.innerText('#clock'),start)
  assert.ok(await p.isVisible(paused))
  await orders()
  await shot('orders')
  if(crossing){
    assert.equal(await p.innerText('#nextChange'),'West exit · ETA '+eta)
    await escape()
  }else{
    await act('brief')
    await shot('booking')
    assert.match(await p.innerText('#panel'),/Pilot booking/)
    await act('keepOrders')
  }
  await tools()
  await shot('tools')
  await act('waypoint')
  await p.mouse.move(viewport.width/2-225,250)
  await shot('plot')
  await escape()
  await shot('cancel-plot')
  await preview()
  await shot('preview')
  await escape()
  assert.ok(!await p.isVisible('#detourPreview'))
  await shot('cancel-preview')
  await preview()
  await act('confirmDetour')
  await shot('w1')
  await orders()
  await shot('w1-orders')
  assert.match(await p.innerText('#patrolDesk'),/Clear W1/)
  await tools()
  await shot('w1-tools')
  await act('direct')
  await shot('direct')
  assert.equal(await p.innerText('#routeEntry'),eta)
  await act('confirmDetour')
  await shot('after-direct')
  for(const mode of ['Manual','Auto']){
    await orders()
    await act('guide')
    await shot(mode.toLowerCase())
    assert.ok(await p.getByText(mode+' helm',{exact:true}).first().isVisible())
  }
  assert.equal(await p.innerText('#clock'),start)
  assert.ok(await p.isVisible(paused))
  if(crossing){
    assert.equal(await p.innerText('#nextChange'),'West exit · ETA '+eta)
  }else{
    await orders()
    await act('brief')
    await act('bookWatch')
    await shot('booked')
    const ordersBox=await p.locator('#patrolDesk').boundingBox(),receipt=await p.locator('#hint').boundingBox()
    assert.ok(!ordersBox||ordersBox.y+ordersBox.height+8<=receipt.y,'Orders covers the booking receipt')
    assert.match(await p.innerText('#patrolTaskNow'),/Record Kelda/)
    const run=async()=>{
      await act('rate')
      await p.click('[data-rate="32"]:visible')
      if(await p.isVisible(paused))await act('pause')
    }
    await run()
    await p.waitForSelector('[data-act=declinePatch]:visible',{timeout:60000})
    await shot('damage')
    await act('declinePatch')
    await run()
    await p.waitForSelector('#panel[open][data-screen=singleResult]',{timeout:60000})
    await shot('result')
    const result=await p.innerText('#panel')
    assert.match(result,/Patrol complete/)
    assert.match(result,/arrival recorded at 09:35/)
    assert.match(result,/Clear · 10:56/)
  }
  assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),raw)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
