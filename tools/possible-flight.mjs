// #397 #60. A later shot leaves Sonar uncertain through Fleet's dispatch.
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

const {BUILD='dist/Abyss.html',OUT='results/possible-flight'}=process.env
const escort=process.argv.includes('--escort')
const target=escort?'C05':'C04'
const view=process.argv.includes('--view')
const baseline=process.argv.includes('--baseline')
const hash=x=>createHash('sha256').update(x).digest('hex')
const body=await readFile(BUILD),url='http://localhost/play'
const report={escort,view,baseline,sha256:hash(body),runs:[],errors:[],passed:false}
await mkdir(OUT,{recursive:true})

function journal(seed,time){
  const s=startCareerPatrol(escort?'raider':'wolf',false,seed),inputs=[[0,'ocean207-2',0,'manual']]
  function until(t){while(s.time<t){step(s);respond(s)}}
  function issue(key,value=null){
    if(key==='select')s.battle.selected=value
    else assert.ok(order(s,key,value))
    record(inputs,s,key,value)
  }
  while(!s.battle.seen164[target]){
    assert.ok(s.time<48)
    issue('survey','Sonar')
    until(s.time+12)
  }
  issue('select',target)
  until(68)
  issue('prepare','single')
  until(72)
  issue('fire')
  if(escort&&time>=150){
    until(150)
    issue('breakOff')
  }
  until(time)
  let raw=null
  assert.ok(saveWar({version:2,name:'Reid',seed},[],s,inputs,null,{getItem:()=>raw,setItem:(_,v)=>raw=v}).ok)
  assert.deepEqual(loadCaptain({getItem:()=>raw}).replay.state,s)
  return raw
}

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--mute-audio']})
async function play(seed,width,height,scale){
  const raw=journal(seed,136),expected=journal(seed,escort?162:150)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true,reduceMotion:true})}]}
  ]}})
  const run={seed,width,height,scale,start:hash(raw),frames:[]}
  report.runs.push(run)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const pause='#top [data-act=pause]'
  const shot=name=>p.screenshot({path:OUT+'/'+width+'-'+seed+'-'+name+'.jpg',quality:90})
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  await use('#continueCareer')
  const moments=[[136,0],[144,8],[150,6]]
  if(escort)moments.push([162,12])
  for(const [time,elapsed] of moments){
    for(let i=0;i<elapsed;i++){
      if(await p.isVisible(pause+'.active'))await use(pause)
      await p.clock.fastForward(1000)
    }
    if(!await p.isVisible(pause+'.active'))await use(pause)
    assert.equal(await p.innerText('#clock'),clock(time))
    const crew=await p.innerText('#crewCall')
    const flight=await p.isVisible('#crewCall [data-act=viewFlight]')
    const evade=await p.isVisible('#crewCall [data-act=evade]')
    await shot(time)
    if(view&&time===136){
      await use('#crewCall [data-act=viewFlight]')
      await p.waitForSelector('#watch[data-mode=observer]')
      await p.clock.fastForward(200)
      run.overhead=await p.innerText('#crewCall')
      assert.match(run.overhead,escort?/Depth charges.*Intent unknown/s:/Possible torpedo.*Intent unknown/s)
      assert.doesNotMatch(run.overhead,/routine|recall|evade/i)
      await shot('overhead')
      await p.keyboard.press('Home')
      await p.clock.fastForward(100)
      assert.equal(await p.getAttribute('#watch','data-mode'),'own')
      await p.keyboard.press('v')
      await p.waitForSelector('#map:visible')
      assert.ok(await p.isVisible('#map'))
      assert.equal(await p.innerText('#crewCall'),crew)
      assert.equal(await p.innerText('#clock'),clock(time))
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
    }
    await use('#patrolTaskNow')
    await use('#patrolDesk [data-act=brief]')
    const brief=await p.innerText('#panel')
    run.frames.push({time,crew,brief,flight,evade})
    const confirmed=!escort&&time===150&&seed===7
    assert.equal(evade,confirmed)
    const dispatch=time===136?'Helicopter overhead · Intent unknown.':seed===10?'Helicopter departed · Fleet reports recall to another group.':'Fleet · Routine helicopter passage · No change to orders.'
    for(const text of [crew,brief]){
      if(escort)assert.match(text,time===162?/Near miss/:new RegExp('Depth charges · '+(162-time)+'s'))
      else assert.match(text,time<150?/Possible torpedo/:confirmed?/Incoming torpedo/:/Warning ended/)
      if(seed===10&&time>=152)assert.doesNotMatch(text,/recall to another group/)
      else assert.equal(text.split(dispatch).length,baseline&&!confirmed?1:2,text)
    }
    assert.equal(flight,!baseline&&!confirmed&&(time===136||seed!==10))
    if(escort){
      const leave='#panel [data-act=breakOffBriefing]'
      assert.equal(await p.isVisible(leave),time<162)
      if(time===150){
        await use(leave)
        await p.keyboard.press('Enter')
        run.receipt=await p.innerText('#panel')
        assert.match(run.receipt,/Breaking off.*Hold fire until port/s)
        assert.equal(run.receipt.includes(dispatch),!baseline)
        assert.ok(!await p.isVisible(leave))
        await shot('withdrawn')
      }
    }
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
  assert.equal(run.watch.split('Helicopter overhead').length,2)
  assert.match(run.watch,seed===10?/recall to another group/:/Routine helicopter passage/)
  await shot('watch')
  await p.close()
  console.log(seed,width,run.saved)
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])for(const seed of [10,7]){
    if(!view||seed===(size[0]===1440?10:7))await play(seed,...size)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(OUT+'/report.json',JSON.stringify(report,null,2)+'\n')
}
