// #60 #397. Replay the flight-watch patrol through the hunting call in the shipped build.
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

const out=process.env.OUT||'results/kite-live',url='http://localhost/play'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=value=>createHash('sha256').update(value).digest('hex')
const report={sha256:hash(body),runs:[],errors:[],passed:false}
const helm=s=>[s.targetHeading,s.targetSpeed,s.targetDepth,s.battle.guided]

function fixture(){
  const s=startCareerPatrol('raider'),inputs=[[0,'ocean207-2',0,'manual']]
  const storage={raw:null,getItem(){return this.raw},setItem(_,v){this.raw=v}}
  function save(){
    assert.ok(saveWar({version:2,name:'Reid',seed:7},[],s,inputs,storage.raw,storage).ok)
    return storage.raw
  }
  function issue(key,value=null){
    record(inputs,s,key,value)
    if(key==='select')s.battle.selected=value
    else assert.ok(order(s,key,value),key)
  }
  function until(time){
    while(s.time<time){
      assert.ok(!s.result)
      step(s)
      respond(s)
    }
  }
  issue('survey','Sonar')
  until(12)
  issue('select','C05')
  issue('prepare','single')
  until(16)
  issue('fire')
  until(52)
  assert.equal(s.battle.response.due,106)
  assert.ok(s.logTimes.includes(52))
  until(106)
  assert.equal(s.battle.response.outcome,'hit')
  issue('patch')
  respond(s)
  until(130)
  issue('survey','Sonar')
  until(152)
  assert.equal(s.battle.flight.phase,'hunt')
  assert.equal(s.battle.patch.finished,136)
  assert.equal(s.battle.patch.result,'Breach sealed in Drive.')
  assert.equal(s.battle.reports166[0].time,142)
  const before=save(),orders=helm(s)
  until(153)
  return {before,orders,expected:save(),state:s}
}

const {before,orders,expected,state}=fixture()
await writeFile(out+'/before.json',before+'\n')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
async function play(name,width,height,scale,quality){
  const chart=name==='chart',viewport={width,height},options={quality,scale,muted:true,reduceMotion:true}
  const run={name,viewport,options,before:hash(before)}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport,reducedMotion:'reduce',storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify(options)},{name:captainKey,value:before}]}
  ]}})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const journal=()=>p.evaluate(key=>localStorage.getItem(key),captainKey)
  const use=selector=>p.locator(selector+':visible').press('Enter')
  const shot=phase=>p.screenshot({path:out+'/'+name+'-'+phase+'.jpg',quality:94})
  const pause='[data-act=pause]',button='#crewCall [data-act=viewFlight]'
  async function view(){
    const control=p.locator(button)
    const withdraw=p.locator('#crewCall [data-act=breakOff]')
    const original=await withdraw.boundingBox()
    assert.ok(original)
    const point=await control.evaluate(node=>{
      const {left,top,right,bottom}=node.getBoundingClientRect(),x=(left+right)/2,y=(top+bottom)/2
      return left>=0&&top>=0&&right<=innerWidth&&bottom<=innerHeight&&
        node.contains(document.elementFromPoint(x,y))?{x,y}:null
    })
    assert.ok(point,'Flight camera button is reachable')
    if(quality==='high')await p.mouse.click(point.x,point.y)
    else await use(button)
    await p.waitForSelector('#game.exterior #sea:visible')
    const moved=await withdraw.boundingBox()
    assert.deepEqual(moved,original,'The patrol-ending choice must stay in place')
    assert.equal(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.closest('button')?.dataset.act,point)==='breakOff',false)
    run.withdraw={original,moved,point}
  }
  async function sample(phase,time,subject){
    await p.clock.fastForward(100)
    const values=run[phase]=await p.evaluate(()=>{
      const read=sel=>document.querySelector(sel).innerText
      return {clock:read('#clock'),owner:read('#helm .helmIdentity'),crew:read('#crewCall'),
        watch:document.querySelector('#game.exterior')?document.querySelector('#watch span').textContent:'',
        mode:document.querySelector('#watch').dataset.mode,
        orders:['heading','speed','depth'].map(id=>document.getElementById(id).value)}
    })
    console.log(name,phase,values.clock,values.watch)
    await shot(phase)
    assert.ok(await p.isVisible(pause+'.active'))
    assert.equal(values.clock,clock(time))
    assert.match(values.owner,/^Sable · Manual$/i)
    assert.match(values.crew,/Helicopter hunting submarines/i)
    assert.deepEqual(values.orders,orders.slice(0,3).map(String))
    assert.match(values.watch,subject)
    if(values.watch){
      const observing=values.watch.includes('Helicopter')
      assert.equal(values.mode,observing?'observer':'own')
      assert.equal(await p.isVisible('[data-act=returnSable]'),observing)
    }
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    await sample('start',152,/^$/)
    const flight=/helicopter|kite|flight/i
    if(!chart){
      await view()
      await sample('hunt',152,flight)
      await p.keyboard.press('p')
      assert.match(await p.innerText('#subject'),/^helicopter$/i)
      await use('[data-act=switchBoat]')
      assert.match(await p.innerText('#subject'),/Sable/i)
      await p.keyboard.press('Escape')
      await sample('photoExit',152,flight)
      await p.keyboard.press('Home')
      await sample('home',152,/Your boat · Sable/i)
      await view()
      await sample('return',152,flight)
      await p.mouse.move(710,400)
      await p.mouse.down()
      await p.mouse.move(505,300,{steps:4})
      await p.mouse.up()
      for(let i=0;i<5;i++)await p.clock.fastForward(200)
      await sample('orbit',152,flight)
    }
    assert.equal(await journal(),before)
    await use(pause)
    await p.clock.fastForward(1000)
    if(!await p.isVisible(pause+'.active'))await use(pause)
    await sample('advanced',153,chart?/^$/:flight)
    await p.keyboard.press('Escape')
    if(!await p.isVisible('[data-act=leaveCareer]'))await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await journal()
    run.saved=hash(saved)
    assert.equal(saved,expected)
    const replay=loadCaptain({getItem:()=>saved}).replay.state
    assert.deepEqual(helm(replay),orders)
    assert.deepEqual(replay,state)
    run.patch=replay.battle.patch
    await p.reload()
    await use('#continueCareer')
    await sample('reload',153,/^$/)
    if(!chart){
      await view()
      await sample('restored',153,flight)
    }
    assert.equal(await journal(),saved)
    return saved
  }catch(error){
    await shot('failure')
    throw error
  }finally{await p.close()}
}
async function passage(seed){
  const s=startCareerPatrol('raider',false,seed)
  while(s.time<143){step(s);respond(s)}
  const storage={raw:null,getItem(){return this.raw},setItem(_,v){this.raw=v}}
  assert.ok(saveWar({version:2,name:'Reid',seed},[],s,[[0,'ocean207-2',0,'manual']],null,storage).ok)
  const name=seed===10?'recall':'routine'
  const viewport={width:1440,height:900},options={quality:'economy',scale:120,muted:true,reduceMotion:true}
  const p=await browser.newPage({offline:true,viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify(options)},{name:captainKey,value:storage.raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=selector=>p.locator(selector+':visible').press('Enter')
  const run={name,viewport,options,seed}
  report.runs.push(run)
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    await use('[data-act=viewFlight]')
    await p.waitForSelector('#game.exterior #sea:visible')
    await p.clock.fastForward(100)
    run.before=await p.innerText('#crewCall')
    assert.match(run.before,/Intent unknown/)
    assert.equal(await p.getAttribute('#watch','data-mode'),'observer')
    await p.screenshot({path:out+'/'+name+'-before.jpg'})
    await use('[data-act=pause]')
    await p.clock.fastForward(1000)
    await p.clock.fastForward(100)
    assert.equal(await p.innerText('#clock'),'02:24')
    run.after=await p.innerText('#crewCall')
    run.mode=await p.getAttribute('#watch','data-mode')
    await p.screenshot({path:out+'/'+name+'-after.jpg'})
    assert.match(run.after,seed===10?/reports recall/:/Routine helicopter passage/)
    assert.equal(run.mode,seed===10?'own':'observer')
    assert.equal(await p.isVisible('[data-act=breakOff]'),false)
    console.log(name,run.mode,run.after)
  }finally{await p.close()}
}
try{
  report.browser=browser.version()
  const chart=await play('chart',1440,900,120,'high')
  await writeFile(out+'/after.json',chart+'\n')
  assert.equal(await play('high',1440,900,120,'high'),chart)
  assert.equal(await play('economy',1920,1080,100,'economy'),chart)
  await passage(8)
  await passage(10)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
