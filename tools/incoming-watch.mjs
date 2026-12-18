// #397. Replay Petrel's return fire with the same loaded tube and manual helm.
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

const out=process.env.OUT||'results/incoming-watch',url='http://localhost/play'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=value=>createHash('sha256').update(value).digest('hex')
const report={sha256:hash(body),runs:[],errors:[],passed:false}
const helm=s=>[s.targetHeading,s.targetSpeed,s.targetDepth,s.battle.guided]

function fixture(choice){
  const s=startCareerPatrol('wolf'),inputs=[[0,'ocean207-2',0,'manual']]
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
  for(let i=1;i<=4;i++){
    issue('survey','Sonar')
    until(i*12)
  }
  issue('select','C04')
  issue('prepare','single')
  until(52)
  issue('fire')
  until(124)
  issue('prepare','single')
  until(129)
  const before=save(),orders=helm(s)
  const prepared={id:'C04',kind:'single',readyAt:128}
  assert.deepEqual(s.battle.prepared,prepared)
  until(130)
  if(choice==='evade'){
    issue('evade')
    assert.ok(!order(s,'fire'))
  }
  until(154)
  assert.deepEqual(s.battle.prepared,prepared)
  assert.deepEqual(helm(s),orders)
  return {before,orders,expected:save(),state:s}
}

async function play(browser,choice,chart){
  const {before,orders,expected,state}=fixture(choice)
  const viewport=chart?{width:1440,height:900}:{width:1920,height:1080},scale=chart?120:100
  const name=(chart?'chart-pointer-':'exterior-keys-')+choice
  if(chart){
    await writeFile(out+'/'+choice+'-before.json',before+'\n')
    await writeFile(out+'/'+choice+'-after.json',expected+'\n')
  }
  const run={name,viewport,scale,orders,before:hash(before)}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale,muted:true,reduceMotion:true})},{name:captainKey,value:before}]}
  ]}})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const shot=phase=>p.screenshot({path:out+'/'+name+'-'+phase+'.jpg',quality:89})
  const journal=()=>p.evaluate(key=>localStorage.getItem(key),captainKey)
  const pause='[data-act=pause]',button='#crewCall [data-act=evade]'
  async function use(selector){
    const control=p.locator(selector+':visible')
    if(!chart)return control.press('Enter')
    const {x,y,width,height}=await control.boundingBox()
    await p.mouse.click(x+width/2,y+height/2)
  }
  let time=129
  async function advance(end){
    while(time<end){
      if(await p.isVisible(pause+'.active'))await use(pause)
      await p.clock.fastForward(1000)
      time++
    }
    if(!await p.isVisible(pause+'.active'))await use(pause)
    assert.equal(await p.innerText('#clock'),clock(end))
  }
  async function sample(phase){
    await p.clock.fastForward(100)
    const crew=await p.innerText('#crewCall')
    const owner=await p.innerText('#helm .helmIdentity')
    const box=await p.locator('#helm').boundingBox()
    run[phase]={time,crew,owner,box}
    console.log(name,phase,time,crew)
    await shot(phase)
    assert.equal(await p.innerText('#clock'),clock(time))
    assert.match(owner,/^Sable · Manual$/i)
    assert.deepEqual(box,run.warning.box)
    return crew
  }
  try{
    const startDate=new Date('2026-01-01')
    await p.clock.install({time:startDate})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+startDate+60000))
    await use('#continueCareer')
    if(!chart)await p.keyboard.press('v')
    await p.waitForSelector(chart?'#map:visible':'#game.exterior #sea:visible')
    assert.match(await sample('warning'),/possible/i)
    assert.ok(!await p.isVisible(button))
    await advance(130)
    const confirmed=await sample('confirmed')
    assert.match(confirmed,/torpedo/i)
    assert.match(confirmed,/24\s*s/)
    assert.ok(await p.isEnabled('[data-act=fire]'))
    assert.ok(await p.isVisible(button))
    assert.ok(await p.locator(button).evaluate(node=>{
      const {left,top,right,bottom}=node.getBoundingClientRect()
      return left>=0&&top>=0&&right<=innerWidth&&bottom<=innerHeight&&
        node.contains(document.elementFromPoint((left+right)/2,(top+bottom)/2))
    }))
    if(choice==='evade'){
      await use(button)
      assert.ok(!await p.isVisible(button))
      assert.match(await sample('ordered'),/45\s*s/)
      assert.ok(await p.isDisabled('[data-act=fire]'))
    }
    await advance(154)
    const outcome=await sample('outcome')
    if(choice==='evade'){
      assert.match(outcome,/miss|clear/i)
      assert.ok(await p.isDisabled('[data-act=fire]'))
    }else{
      assert.match(outcome,/Sable/i)
      assert.ok(await p.isVisible('#crewCall [data-act=patch]'))
    }
    await p.keyboard.press('Escape')
    if(!await p.isVisible('[data-act=leaveCareer]'))await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await journal()
    assert.equal(saved,expected)
    run.saved=hash(saved)
    const replay=loadCaptain({getItem:()=>saved}).replay.state
    assert.deepEqual(helm(replay),orders)
    assert.deepEqual(replay,state)
    await p.reload()
    await use('#continueCareer')
    assert.equal(await p.innerText('#clock'),clock(time))
    assert.equal(await journal(),saved)
    if(!chart)await p.keyboard.press('v')
    assert.equal(await sample('reload'),outcome)
    run.restored=true
    if(choice==='evade'){
      while(replay.time<174){
        step(replay)
        respond(replay)
      }
      assert.ok(!order(replay,'fire'))
      step(replay)
      respond(replay)
      assert.ok(order(replay,'fire'))
      run.launchResumed=replay.time
    }
  }catch(error){
    await shot('failure')
    throw error
  }finally{await p.close()}
}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
try{
  report.browser=browser.version()
  for(const chart of [true,false])for(const choice of ['evade','continue'])await play(browser,choice,chart)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
