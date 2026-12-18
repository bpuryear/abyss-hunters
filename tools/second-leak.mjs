// #397 #37 #389. Compare both immediate responses to a second leak.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'
import {wolfHuntJournal} from './wolf-hunt-journal.mjs'
import {clock} from '../operations.js'

const {BUILD='dist/Abyss.html',OUT='results/second-leak'}=process.env
const baseline=process.argv.includes('--baseline')
const hash=x=>createHash('sha256').update(x).digest('hex')
const body=await readFile(BUILD),url='http://localhost/play'
const report={baseline,sha256:hash(body),runs:[],errors:[],passed:false}
await mkdir(OUT,{recursive:true})

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--mute-audio']})
async function play(choice,width,height,scale){
  const raw=wolfHuntJournal(157,{evadeAt:Infinity})
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true,reduceMotion:true})}]}
  ]}})
  const run={choice,width,height,scale,start:hash(raw)}
  report.runs.push(run)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const pause='#top [data-act=pause]'
  const shot=name=>p.screenshot({path:OUT+'/'+width+'-'+choice+'-'+name+'.jpg',quality:90})
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  await use('#continueCareer')
  const leave='#crewCall [data-act=breakOff]'
  const evade='#crewCall [data-act=evade]'
  const hunt='Fleet · Helicopter hunting submarines'
  async function advance(time){
    while(await p.innerText('#clock')!==clock(time)){
      if(await p.isVisible(pause+'.active'))await use(pause)
      const before=await p.innerText('#clock')
      await p.clock.fastForward(1000)
      const now=await p.innerText('#clock')
      assert.ok(now>before&&now<=clock(time),now)
    }
    if(!await p.isVisible(pause+'.active'))await use(pause)
  }
  assert.ok(await p.isVisible(evade))
  await advance(158)
  assert.ok(!await p.isVisible(evade)&&!await p.isVisible(leave))
  await use('#patrolTaskNow')
  await use('#patrolDesk [data-act=brief]')
  run.brief=await p.innerText('#panel')
  assert.match(run.brief,/Torpedo hit Sable · Trim patch · 18 s left/)
  await use('#panel [data-act=reviewBreach]')
  assert.equal(await p.evaluate(()=>document.activeElement.id),'crewCall')
  await p.keyboard.press('Enter')
  await p.clock.fastForward(2000)
  assert.equal(await p.innerText('#clock'),'02:38')
  run.offer=await p.innerText('#crewCall')
  assert.ok(run.offer.includes(hunt))
  assert.match(run.offer,/Neither option has an estimated arrival at East/)
  run.forecast=await p.innerText('#crewWater')
  assert.equal(run.forecast.includes('Drive'),!baseline)
  assert.equal(run.forecast.includes('Trim'),!baseline)
  assert.match(run.forecast,/23% water/)
  if(!baseline){
    assert.match(run.forecast,/Both at 30s if no hits · 23% water rising/)
    assert.match(run.forecast,/Leaks after Patch · Drive\nLeaks after Skip · Drive \+ Trim$/)
    assert.ok(await p.locator('#crewWater').evaluate(el=>el.scrollWidth<=el.clientWidth))
  }
  run.controls=await p.locator('#crewCall button:visible').evaluateAll(buttons=>buttons.map(b=>{
    const r=b.getBoundingClientRect()
    return {name:b.dataset.act,x:r.x,y:r.y,hit:b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
  }))
  assert.ok(run.controls.every(b=>b.hit))
  await shot('review')
  const key='#crewCall [data-act='+choice+']'
  if(width===1920){
    await p.keyboard.press('Tab')
    if(choice==='declinePatch')await p.keyboard.press('Tab')
    assert.ok(await p.isVisible(key+':focus'))
  }
  await use(key)
  assert.ok(await p.isVisible(leave))
  run.accepted=await p.innerText('#crewCall')
  await advance(188)
  await shot('result')
  await p.keyboard.press('Escape')
  await use('[data-act=leaveCareer]')
  await use('[data-act=saveCaptainExit]')
  await p.waitForSelector('#continueCareer:visible')
  const saved=await p.evaluate(k=>localStorage.getItem(k),captainKey)
  const replay=value=>loadCaptain({getItem:()=>value}).replay
  const {state:s,inputs}=replay(saved),startState=replay(raw)
  const helm=t=>[t.targetHeading,t.targetDepth,t.targetSpeed]
  assert.deepEqual(inputs,[...startState.inputs,[158,choice,null]])
  assert.deepEqual(helm(s),helm(startState.state))
  run.saved=hash(saved)
  const {water,trim,drive}=s.battle.own
  run.result={water,trim,drive,kits:s.repairs,helm:helm(s)}
  assert.equal(s.time,188)
  assert.equal(water,142)
  assert.equal(drive,1)
  assert.equal(trim,Number(choice!=='patch'))
  assert.equal(s.repairs,startState.state.repairs-Number(choice==='patch'))
  await p.reload()
  await use('#continueCareer')
  assert.equal(await p.innerText('#clock'),'03:08')
  await advance(218)
  await p.keyboard.press('Escape')
  await use('[data-act=leaveCareer]')
  await use('[data-act=saveCaptainExit]')
  await p.waitForSelector('#continueCareer:visible')
  const resumed=await p.evaluate(k=>localStorage.getItem(k),captainKey)
  run.resumed=hash(resumed)
  run.later=replay(resumed).state.battle.own.water
  assert.equal(run.later,choice==='patch'?172:232)
  await p.close()
  console.log(width,choice,run.result,run.later)
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])
    for(const choice of ['patch','declinePatch'])await play(choice,...size)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(OUT+'/report.json',JSON.stringify(report,null,2)+'\n')
}
