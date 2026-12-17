// OUT=docs/evidence/war-patrol node tools/war-patrol.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const out=process.env.OUT||'results/war-patrol'
const body=await readFile('dist/Abyss.html')
const hash=data=>createHash('sha256').update(data).digest('hex')
const report={sha256:hash(body),runs:[],errors:[],passed:false}
const url='http://localhost/play'
await mkdir(out,{recursive:true})

async function play(browser,width,height,scale,heavy=false){
  const run={width,height,scale}
  if(heavy)report.heavy=run
  else report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.setDefaultTimeout(30000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  p.on('pageerror',e=>report.errors.push(e.message))
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:86})
  const journal=()=>p.evaluate(()=>localStorage.getItem('abyss.captain.1'))
  const use=selector=>p.locator(selector+':visible').press('Enter')
  const paused=()=>p.locator('[data-act=pause].active').isVisible()
  const desk=p.locator('#patrolDesk:visible')
  const fire='#weaponDrawer [data-act=fire]'
  const errands=/\b(?:supplies|mail|ferry|passengers|pickup|recorder)\b/i
  async function orders(stage){
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.clock.fastForward(100)
    assert.ok(await paused())
    await use('#patrolTaskNow')
    assert.equal(await desk.getAttribute('data-page'),'Orders')
    const result=run[stage]={clock:await p.innerText('#clock'),task:await p.innerText('#patrolTaskNow'),orders:await desk.innerText()}
    if(stage==='resumed')await shot(stage)
    assert.doesNotMatch(result.task+' '+result.orders,errands)
    assert.equal(await desk.locator('[data-act=takeMail],[data-act=takeSupplies]').count(),0)
    await use('#deskClose')
    return result
  }
  async function contacts(){
    if(await desk.isVisible())return
    await use('#stationsToggle')
    await desk.getByRole('button',{name:'Contacts',exact:true}).press('Enter')
  }
  const drawer=p.locator('#weaponDrawer:visible')
  async function weapons(){
    if(!await drawer.isVisible())await use('#ownWeapons')
    assert.ok(await drawer.locator('#tubePanel').isVisible())
  }
  async function advance(seconds){
    for(let i=0;i<seconds;i++){
      if(await paused())await use('[data-act=pause]')
      await p.clock.fastForward(1000)
    }
    if(!await paused())await use('[data-act=pause]')
    assert.ok(await paused())
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    assert.equal(await journal(),null)
    await use('#newCareer')
    await p.fill('#captainName','Reid')
    await use('#choosePatrol')
    await use(heavy?'[data-war=wolf]':'[data-war=raider]')
    run.brief=await p.innerText('#panel')
    if(!heavy)await shot('brief')
    assert.doesNotMatch(run.brief,errands)
    await use('#sailWar')
    const departure=await orders('orders')
    assert.equal(departure.clock,'00:00')
    if(heavy){
      assert.match(departure.task,/Sink Petrel/i)
      for(let i=0;i<4;i++){
        await contacts()
        await desk.getByRole('button',{name:'Sonar',exact:true}).press('Enter')
        await advance(12)
      }
      await contacts()
      await desk.locator('#unitList button:visible').filter({hasText:/Petrel/i}).press('Enter')
      await weapons()
      await use('[data-act=prepareHeavy]')
      await p.keyboard.press('n')
      for(let i=0;i<15&&!await paused();i++)await p.clock.fastForward(500)
      await weapons()
      run.ready=await p.innerText('#tubeNote')
      assert.equal(await p.innerText('#clock'),'01:12')
      await contacts()
      await use(fire)
      await advance(36)
      run.outcome=await p.innerText('#patrolTaskNow')
      assert.match(await p.innerText('#patrolTaskNow'),/Petrel sunk/i)
      assert.match(run.ready,/Heavy · Ready to launch/i)
      return
    }
    assert.match(departure.task,/Sink Kelda/i)
    await contacts()
    await desk.getByRole('button',{name:'Sonar',exact:true}).press('Enter')
    await advance(12)
    await contacts()
    const target=desk.locator('#unitList button:visible').filter({hasText:/Kelda/i})
    await target.press('Enter')
    assert.equal(await target.getAttribute('aria-pressed'),'true')
    run.contacts=await desk.innerText()
    assert.match(run.contacts,/Sonar · Kelda reported/i)
    await shot('contacts')
    await weapons()
    assert.ok(await target.isVisible())
    const ready=()=>p.locator(fire+':visible:enabled').count()
    assert.equal(await ready(),0)
    await use('[data-act=prepareHeavy]')
    run.heavy=await drawer.innerText()
    assert.match(run.heavy,/Preparing · 24 s/i)
    assert.equal(await ready(),0)
    await use('[data-act=standDown]')
    run.cancelled=await drawer.innerText()
    assert.equal(await ready(),0)
    assert.equal(await p.innerText('#clock'),'00:12')
    assert.match(await drawer.locator('#weaponTarget:visible').innerText(),/Kelda/i)
    assert.match(run.cancelled,/6 torpedoes · 1 VLS/i)
    assert.match(run.cancelled,/Heavy · 24 s/i)
    assert.match(run.cancelled,/Single · 4 s/i)
    for(const stage of ['first','second']){
      await use('[data-act=prepareSingle]')
      assert.equal(await ready(),0)
      if(stage==='first'){
        run.prep=await drawer.innerText()
        assert.match(run.prep,/Preparing · 4 s/i)
        await shot('prep')
      }
      await advance(4)
      await contacts()
      await weapons()
      assert.equal(await ready(),1)
      assert.match(await p.innerText(fire),/Launch · Kelda/i)
      await use(fire)
      assert.match(await p.innerText(fire),/Kelda · 00:36/i)
      if(stage==='first'){
        run.launch=await drawer.innerText()
        assert.match(await drawer.locator('#weaponTarget:visible').innerText(),/Kelda/i)
        assert.match(run.launch,/5 torpedoes · 1 VLS/i)
        await shot('launch')
      }
      await advance(36)
      await contacts()
      await weapons()
      run[stage]=await desk.innerText()+'\n'+await drawer.innerText()
      assert.match(run[stage],stage==='first'?/Damaged/i:/Confirmed sunk/i)
    }
    await use('#deskClose')
    await use('#ownWeapons')
    assert.ok(!await drawer.isVisible())
    const result=await orders('result')
    assert.equal(result.clock,'01:32')
    assert.match(result.task,/Kelda sunk/i)
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await journal()
    assert.ok(saved)
    const packet=JSON.parse(saved)
    assert.deepEqual(packet.career,{name:'Reid',seed:7,version:2})
    assert.deepEqual(packet.journal.map(row=>row.mission),['raider'])
    run.journal=hash(saved)
    await p.reload()
    await use('#continueCareer')
    assert.deepEqual(await orders('resumed'),result)
    assert.equal(await journal(),saved)
    console.log(width,result)
  }catch(error){
    await shot('failure')
    console.error(await p.innerText('body'),report.errors)
    throw error
  }finally{await p.close()}
}

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
try{
  report.browser=browser.version()
  await play(browser,1440,900,120)
  await play(browser,1920,1080,100)
  await play(browser,1920,1080,100,true)
  assert.equal(report.runs[0].journal,report.runs[1].journal)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
