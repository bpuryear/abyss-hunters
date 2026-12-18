// #397 #60 #22 #38. Launch from helicopter view, follow the weapon and return to Sable.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {clock} from '../operations.js'
import {captainKey,saveWar} from '../captain-save.js'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'

function fixture(kind){
  const s=startCareerPatrol('raider'),inputs=[[0,'ocean207-2',0,'manual']]
  function until(time){
    while(s.time<time){
      assert.ok(!s.result)
      step(s)
      respond(s)
    }
  }
  record(inputs,s,'survey','Sonar')
  assert.ok(order(s,'survey','Sonar'))
  until(12)
  record(inputs,s,'select','C05')
  s.battle.selected='C05'
  record(inputs,s,'prepare',kind)
  assert.ok(order(s,'prepare',kind))
  until(136)
  assert.equal(s.battle.flight.phase,'overhead')
  assert.ok(s.battle.prepared.readyAt<=s.time)
  const storage={value:null,getItem(){return this.value},setItem(_,v){this.value=v}}
  assert.ok(saveWar({version:2,name:'Lynn',seed:7},[],s,inputs,null,storage).ok)
  return storage.value
}

const prior=process.argv.includes('--prior'),out=process.env.OUT||'results/flight-launch'
const url='http://localhost/play',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const report={prior,sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[],passed:false}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
async function run(width,height,scale,kind){
  const id=[width,kind].join('-'),row={id,scale}
  report.runs.push(row)
  const options={scale,muted:true,followHits:true,reduceMotion:false}
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:fixture(kind)},{name:'options',value:JSON.stringify(options)}]}
  ]}})
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const fire='#weaponDrawer [data-act=fire]'
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:90})
  const read=()=>p.evaluate(()=>{
    const q=id=>document.getElementById(id)
    return {mode:q('game').classList.contains('exterior')?q('watch').dataset.mode:'chart',
      helm:['heading','speed','depth'].map(id=>q(id).value),time:q('clock').innerText,
      paused:!!document.querySelector('[data-act=pause].active'),stock:q('tubeStatus').textContent}
  })
  try{
    await p.clock.install({time:new Date('2026-01-01')})
    await p.goto(url)
    await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await use('#continueCareer')
    await use('#crewCall [data-act=viewFlight]')
    await p.waitForSelector('#game.exterior #watch[data-mode=observer]')
    await p.clock.fastForward(100)
    row.before=await read()
    assert.ok(row.before.paused)
    assert.equal(row.before.time,clock(136))
    assert.match(row.before.stock,/6 torpedoes · 1 VLS/)
    row.flight=await p.innerText('#watch')
    assert.match(row.flight,/helicopter/i)
    await use('#ownWeapons')
    await p.clock.fastForward(100)
    assert.deepEqual(await read(),row.before)
    row.ready=await p.innerText('#tubeNote')
    await shot('ready')
    console.log(id,row.ready)
    assert.match(row.ready,/Launch keeps time paused/)
    assert.match(row.ready,prior?/View stays put/:/Helicopter view stays/)
    assert.doesNotMatch(row.ready,prior?/Helicopter view stays/:/View stays put|Camera follows/)
    assert.equal(await p.getAttribute(fire,'aria-describedby'),'tubeNote launchCost')
    assert.ok(await p.locator(fire).evaluate(el=>{
      const box=el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(box.left+box.width/2,box.bottom-3))
    }))
    await use(fire)
    await p.clock.fastForward(1000)
    row.after=await read()
    row.launched=await p.innerText('#watch')
    await shot('launched')
    assert.match(row.launched,/helicopter/i)
    assert.deepEqual(row.after,{...row.before,stock:row.after.stock})
    assert.match(row.after.stock,kind==='vls'?/6 torpedoes · 0 VLS/:/5 torpedoes · 1 VLS/)
    assert.ok(!await p.isVisible(fire+':enabled'))
    await p.keyboard.press('w')
    await p.clock.fastForward(100)
    row.follow=await read()
    row.weapon=await p.innerText('#watch')
    assert.deepEqual(row.follow,{...row.after,mode:'event'})
    await p.keyboard.press('Home')
    await p.clock.fastForward(100)
    row.home=await read()
    assert.deepEqual(row.home,{...row.after,mode:'own'})
    assert.match(await p.innerText('#watch'),/Sable/i)
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  await run(1440,900,120,'single')
  await run(1920,1080,150,'vls')
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
