// #397 #103 #6. Selecting a return lane and ending attacks are independent orders.
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain,saveWar} from '../captain-save.js'
import {order} from '../sim.js'
import {record} from '../single-check.js'

const {BUILD='dist/Abyss.html',OUT='results/reid-west'}=process.env
const swap=process.argv.includes('--swap')
const baseline=process.argv.includes('--baseline')
const body=await readFile(BUILD)
const raw=(await readFile('docs/evidence/reid-west/start.json','utf8')).trim()
const hash=x=>createHash('sha256').update(x).digest('hex')
const report={build:hash(body),baseline,runs:[],errors:[],passed:false}
await mkdir(OUT,{recursive:true})
function expected(commands){
  const storage={raw,getItem(){return this.raw},setItem(_,v){this.raw=v}}
  const {career,replay:{state:s,inputs}}=loadCaptain(storage)
  for(const key of commands){
    assert.ok(order(s,key),key)
    record(inputs,s,key)
  }
  assert.ok(saveWar(career,[],s,inputs,raw,storage).ok)
  return storage.raw
}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
const origin='http://localhost',url=origin+'/play'
async function run(width,height,scale,scenario,commands){
  const sea=swap?width===1440:width===1920
  const first=commands[0]==='breakOff',west=commands.includes('selectExit')
  const name=width+'-'+scenario,row={name,scale,sea,commands}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true,reduceMotion:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const shot=stage=>p.screenshot({path:OUT+'/'+name+'-'+stage+'.jpg',quality:88})
  const use=async selector=>{
    const control=p.locator(selector+':visible')
    if(sea)return control.press('Enter')
    const {x,y,width,height}=await control.boundingBox()
    await p.mouse.click(x+width/2,y+height/2)
  }
  const journal=()=>p.evaluate(key=>localStorage.getItem(key),captainKey)
  const compare='#crewCall [data-act=huntExits]',leave='#crewCall [data-act=breakOff]'
  const crew=()=>p.innerText('#crewCall')
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await p.locator('#continueCareer').press('Enter')
    if(sea)await p.keyboard.press('v')
    assert.equal(await p.isVisible('#game.exterior #sea'),sea)
    if(first)await use(leave)
    row.shortcut=await p.isVisible(compare)
    await shot('before')
    if(first&&baseline)await p.keyboard.press('q')
    else await use(compare)
    const panel='#passageReview'
    row.review=await p.innerText(panel)
    assert.match(row.review,/East.*210 s.*West.*12 s/s)
    assert.match(row.review,/Switching keeps helm orders/)
    if(!first)assert.match(row.review,baseline?/Only Break off ends attacks/:/Only Break off stops new attacks by Sable/)
    else if(!baseline){
      assert.match(row.review,/still hunting/i)
      assert.match(row.review,/hold fire until port/i)
      assert.doesNotMatch(row.review,/Only Break off/)
    }
    await shot('review')
    await p.clock.fastForward(2000)
    const button=panel+(west?' [data-act=confirmPassage]':' [data-act=close]')
    assert.match(await p.innerText(button),west?/Select West/:/Keep East/)
    await use(button)
    await p.waitForSelector('#panel',{state:'hidden'})
    await p.clock.fastForward(50)
    assert.equal(await journal(),raw)
    assert.equal(await p.isVisible(leave),!first)
    row.selected=await crew()
    if(commands[1]==='breakOff')await use(leave)
    row.ordered=await crew()
    const withdrawn=commands.includes('breakOff')
    if(withdrawn)assert.match(row.ordered,/still hunting.*Hold fire until port.*Steer to West exit/i)
    else assert.match(row.ordered,/End attacks this patrol/)
    assert.equal(await p.innerText('#clock'),'02:53')
    assert.ok(await p.isVisible('#top [data-act=pause].active'))
    await shot('ordered')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await journal()
    assert.equal(saved,expected(commands))
    row.saved=hash(saved)
    const {state:s}=loadCaptain({getItem:()=>saved}).replay
    row.helm=[s.targetHeading,s.targetSpeed,s.targetDepth,s.battle.guided]
    row.exit=[s.goal.name,s.goal.hold,s.battle.plan.seconds]
    assert.deepEqual(row.helm,[36,9,38,false])
    assert.deepEqual(row.exit,west?['West exit',12,0]:['East exit',210,0])
    assert.ok(!s.battle.exitBooking)
    assert.equal(s.battle.flight.phase,'hunt')
    assert.equal(!!s.battle.flight.withdrawn,withdrawn)
    await p.reload()
    await p.locator('#continueCareer').press('Enter')
    assert.equal(await p.innerText('#clock'),'02:53')
    assert.ok(await p.isVisible('#top [data-act=pause].active'))
    assert.equal(await crew(),row.ordered)
    assert.equal(await journal(),saved)
    assert.equal(await p.isVisible(leave),!withdrawn)
    row.restored=await p.innerText('#patrolTaskNow')
    assert.match(row.restored,west?/West exit/i:/East exit/i)
    await shot('restored')
    console.log(name,row.shortcut,row.exit,row.helm)
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  report.browser=browser.version()
  for(const size of [[1440,900,120],[1920,1080,150]])
    if(swap)await run(...size,'leaveFirst',['breakOff','selectExit'])
    else for(const [scenario,commands] of Object.entries({leaveFirst:['breakOff','selectExit'],west:['selectExit'],westFirst:['selectExit','breakOff'],keep:[]}))
      await run(...size,scenario,commands)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(OUT+'/report.json',JSON.stringify(report,null,2)+'\n')
}
