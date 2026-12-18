// #397 #22 #60. Does ending Evade restore launch authority after Break off?
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {captainKey,saveWar,loadCaptain} from '../captain-save.js'
import {record} from '../single-check.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {clock} from '../operations.js'

const {BUILD='dist/Abyss.html',OUT='results/evade-withdraw'}=process.env
const baseline=process.argv.includes('--baseline')
const hash=x=>createHash('sha256').update(x).digest('hex')
const body=await readFile(BUILD),url='http://localhost/play'
const report={baseline,sha256:hash(body),runs:[],errors:[],passed:false}
await mkdir(OUT,{recursive:true})

function journal(withdraw,time){
  const s=startCareerPatrol('wolf',false,7),inputs=[[0,'ocean207-2',0,'manual']]
  function until(t){while(s.time<t){step(s);respond(s)}}
  function issue(key,value=null){
    if(key==='select')s.battle.selected=value
    else assert.ok(order(s,key,value))
    record(inputs,s,key,value)
  }
  issue('survey','Sonar')
  until(12)
  issue('select','C05')
  issue('prepare','single')
  until(16)
  issue('fire')
  for(let i=0;i<3;i++){
    issue('survey','Sonar')
    until(s.time+12)
  }
  issue('select','C04')
  issue('prepare','single')
  until(56)
  issue('fire')
  until(134)
  issue('evade')
  until(160)
  if(withdraw)issue('breakOff')
  until(time)
  let raw=null
  assert.ok(saveWar({version:2,name:'Reid',seed:7},[],s,inputs,null,{getItem:()=>raw,setItem:(_,v)=>raw=v}).ok)
  assert.deepEqual(loadCaptain({getItem:()=>raw}).replay.state,s)
  return raw
}

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--mute-audio']})
async function play(withdraw,width,height,scale){
  const raw=journal(false,160),expected=journal(withdraw,179)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true,reduceMotion:true})}]}
  ]}})
  const run={withdraw,width,height,scale,start:hash(raw),frames:[]}
  report.runs.push(run)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const pause='#top [data-act=pause]'
  const shot=name=>p.screenshot({path:OUT+'/'+width+'-'+(withdraw?'withdraw':'stay')+'-'+name+'.jpg',quality:90})
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  await use('#continueCareer')
  const leave='#crewCall [data-act=breakOff]'
  assert.ok(await p.isVisible(leave))
  if(withdraw)await use(leave)
  for(const [time,elapsed] of [[160,0],[178,18],[179,1]]){
    for(let i=0;i<elapsed;i++){
      if(await p.isVisible(pause+'.active'))await use(pause)
      await p.clock.fastForward(1000)
    }
    if(!await p.isVisible(pause+'.active'))await use(pause)
    assert.equal(await p.innerText('#clock'),clock(time))
    const crew=await p.innerText('#crewCall')
    assert.equal(await p.isVisible(leave),!withdraw)
    await use('#ownWeapons')
    const drawer=await p.innerText('#weaponDrawer')
    const options=await p.locator('#weaponDrawer [data-act^=prepare]:visible:enabled').count()
    const frame={time,crew,drawer,options}
    run.frames.push(frame)
    await shot(time)
    if(withdraw){
      assert.equal(options,0)
      assert.match(drawer,baseline&&time<179?/Launches suspended/:baseline?/Hold fire until port/:/Launches locked until port/)
      if(!baseline&&time<179){
        assert.match(crew,/Helicopter still hunting/)
        assert.match(crew,/Torpedo missed Sable/)
        assert.ok(await p.isVisible('#crewCall [data-act=huntExits]'))
      }
    }
    await use('#closeWeapons')
    await use('#patrolTaskNow')
    await use('#patrolDesk [data-act=brief]')
    frame.brief=await p.innerText('#panel')
    if(withdraw)assert.match(frame.brief,/Hold fire until port/)
    await p.keyboard.press('Escape')
    await use('#deskClose')
  }
  await p.keyboard.press('Escape')
  await use('[data-act=leaveCareer]')
  await use('[data-act=saveCaptainExit]')
  await p.waitForSelector('#continueCareer:visible')
  const saved=await p.evaluate(k=>localStorage.getItem(k),captainKey)
  run.saved=hash(saved)
  assert.equal(run.saved,hash(expected))
  await p.reload()
  await use('#continueCareer')
  assert.equal(await p.innerText('#crewCall'),run.frames.at(-1).crew)
  await p.keyboard.press('k')
  run.watch=await p.innerText('#allLog')
  const locked=withdraw&&!baseline
  assert.equal(run.watch.includes('Launch hold lifted'),!locked)
  assert.equal(run.watch.includes('Evade ended. Launches locked until port.'),locked)
  await p.fill('#reportSearch','Sable')
  await shot('watch')
  await p.close()
  console.log(withdraw,width,run.saved)
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])for(const withdraw of [true,false]){
    await play(withdraw,...size)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(OUT+'/report.json',JSON.stringify(report,null,2)+'\n')
}
