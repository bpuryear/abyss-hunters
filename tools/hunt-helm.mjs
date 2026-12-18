// #397 #60 · Break off during a drive patch with a second order against Kelda.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {captainKey,loadCaptain,saveWar} from '../captain-save.js'
import {record} from '../single-check.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/hunt-helm',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=x=>createHash('sha256').update(x).digest('hex')
await mkdir(out,{recursive:true})
function fixture(mode){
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
  function until(t){
    while(s.time<t){step(s);assert.ok(!s.result);respond(s)}
  }
  issue('survey','Sonar')
  until(12)
  issue('select','C05')
  issue('prepare','single')
  until(36)
  issue('fire')
  until(133)
  issue('survey','Sonar')
  until(mode==='out' ? 133 : mode==='ready' ? 140 : 142)
  issue('prepare','single')
  if(mode==='out'){until(137);issue('fire')}
  until(143)
  issue('patch')
  respond(s)
  until(144)
  const before=save()
  assert.equal(s.battle.flight.phase,'hunt')
  assert.equal(s.battle.patch.remaining,29)
  assert.equal(s.battle.observation.until,145)
  issue('breakOff')
  assert.ok(!s.battle.prepared)
  const after=save()
  until(173)
  assert.equal(s.battle.patch.finished,173)
  assert.equal(s.contacts.find(v=>v.id==='C05').loss,mode==='out'?2:1)
  return {mode,before,after,end:save()}
}
const cases=['loading','ready','out'].map(fixture)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
const report={baseline,sha256:hash(body),browser:browser.version(),runs:[],errors:[]}
async function run({mode,before,after,end},width,height,scale){
  const pointer=width===1920,row={mode,width,height,scale,before:hash(before)}
  report.runs.push(row)
  const prefix=out+'/'+width+'-'+mode+'-'
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:before},{name:'options',value:JSON.stringify({scale,muted:true,reduceMotion:true})}]}
  ]}})
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  p.on('pageerror',e=>report.errors.push(e.message))
  const use=q=>pointer?p.click(q):p.locator(q+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:prefix+stage+'.jpg',quality:88})
  const raw=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const leave='[data-act=breakOff]',pause='[data-act=pause]'
  async function save(expected){
    await use('#closeWeapons')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await raw()
    assert.equal(hash(saved),hash(expected))
    const {state:s,inputs}=loadCaptain({getItem:()=>saved}).replay
    assert.equal(inputs.filter(a=>a[1]==='breakOff').length,1)
    assert.equal(s.battle.ammo,mode==='out'?4:5)
    assert.equal(s.battle.guided,false)
    return hash(saved)
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await p.focus('#continueCareer')
    row.title=await p.innerText('#menuHint')
    await use('#continueCareer')
    await use('#ownWeapons')
    row.crew=await p.innerText('#crewCall')
    row.order=await p.innerText('#tubeNote')
    const cost=mode==='out'?/Launched weapons continue/:baseline?/cancels preparation/:mode==='ready'?/Cancels loaded order. Round kept/:/Cancels preparation. Round kept/
    for(const line of [row.title,row.crew])assert.match(line,cost)
    assert.match(row.order,mode==='out'?/in water/:mode==='ready'?/Ready to launch/:/Paused with game/)
    assert.ok(await p.locator(leave).evaluate(el=>{
      const r=el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }))
    assert.equal(await raw(),before)
    await shot('before')
    await use(leave)
    assert.ok(!await p.isVisible(leave))
    row.withdrawn=await p.innerText('#crewCall')
    assert.match(row.withdrawn,/still hunting.*Steer to East exit/)
    row.after=await save(after)
    await p.reload()
    await use('#continueCareer')
    await use('#ownWeapons')
    assert.equal(await p.innerText('#clock'),'02:24')
    for(let i=0;i<29;i++){
      if(await p.isVisible(pause+'.active'))await use(pause)
      await p.clock.fastForward(1000)
    }
    if(!await p.isVisible(pause+'.active'))await use(pause)
    assert.equal(await p.innerText('#clock'),'02:53')
    row.result=await p.innerText('#tubeNote')
    row.alert=await p.innerText('#crewCall')
    assert.match(row.alert,/still hunting/)
    assert.match(row.result,baseline?/Attack abandoned/:mode==='out'?/Confirmed sunk · 02:53/:/Damaged · 01:12/)
    assert.match(row.result,/Hold fire until port/)
    assert.ok(!await p.isVisible('[data-act=fire]'))
    await shot('result')
    row.end=await save(end)
    console.log(width,mode,row.order,row.result)
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])for(const f of cases)await run(f,...size)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
