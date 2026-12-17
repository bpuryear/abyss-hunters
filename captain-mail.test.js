import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {nextCaptain,saveCaptain,loadCaptain,settleCaptain,endCaptain} from './captain-save.js'
import {startCareerPatrol} from './captain-patrol.js'
import {campaignHint,prepareDeparture} from './captain-flow.js'
import {canTakeMail,mailSite} from './captain-calendar.js'
import {serviceLedger} from './captain-review.js'
import {record,decodeBattle} from './single-check.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {patrolTask} from './patrol-task.js'

test('Only a free captain alongside a sailing Lark can accept mail through 06:15 inclusive',()=>{
  for(const [mission,sailing,time,offset,allowed] of [
    ['explore',true,900,400,true],['explore',true,900,401,false],['explore',true,901,0,false],
    ['explore',false,500,0,false],['onward',true,500,0,false],['free',true,500,0,false]
  ]){
    const s=startCareerPatrol(mission,sailing)
    const p=mailSite(time)
    Object.assign(s,{time,x:p.x+offset,y:p.y})
    const before=structuredClone(s)
    assert.equal(order(s,'takeMail',1),false)
    assert.equal(order(s,'takeMail'),allowed)
    if(!allowed)assert.deepEqual(s,before)
    else assert.equal(order(s,'takeMail'),false)
  }
})

const m=JSON.parse(readFileSync(new URL('./docs/evidence/second-patrol/m.json',import.meta.url)))
function advance(s,time){
  while(!s.result&&s.time<time){step(s);respond(s)}
}
function mackenzie(linden){
  const {career}=loadCaptain({getItem:()=>m.slots[m.startSlot]})
  return prepareDeparture(nextCaptain(career,'explore',linden)).state
}
function checkCue(s,eligible){
  const {task,deadline}=patrolTask(s)
  assert.equal(canTakeMail(s),eligible,'eligibility at '+s.time)
  const hold=s.battle.plan.seconds
  const area=s.goal.name==='East exit'?'Linden Roads':'West Sound'
  assert.deepEqual([task,deadline],eligible?
    ['Lark alongside · Optional mail','Orders while within 400 m']:hold?
    ['Returning via '+s.goal.name,'Hold '+hold+' / '+s.goal.hold+' s']:
    ['Free patrol · '+area,'Return via '+s.goal.name+' · '+s.goal.hold+' s'],'task at '+s.time)
}
for(const [speed,first,last] of [[9,447,608],[16,263,350]]){
  for(const linden of [true,false])test('Mackenzie · mail cue at '+speed+' kn · '+(linden?'Linden':'West'),()=>{
    const s=mackenzie(linden)
    if(speed!==9)order(s,'speed',speed)
    assert.equal(s.targetSpeed,speed)
    for(let time=0;time<=901&&!s.result;time++){
      advance(s,time)
      assert.equal(s.time,time)
      checkCue(s,linden&&time>=first&&time<=last)
    }
    assert.equal(s.time,linden&&speed===16?750:901)
    assert.ok(!s.battle.career.pickup)
  })
}

test('Lark moves out of range after one tick and a stale mail order fails before expiry',()=>{
  const s=mackenzie(true)
  Object.assign(s,{time:899,x:1399,y:2900})
  checkCue(s,true)
  assert.match(patrolTask(s).orders,/Lark · 400 m away\nTake mail within 400 m of Lark by 06:15 UTC/)
  s.time++
  checkCue(s,false)
  // Even a fraction of a metre outside must read higher than the transfer radius.
  assert.match(patrolTask(s).orders,/Lark out of reach · 401 m away · Pickup closes at 06:15 UTC/)
  assert.doesNotMatch(patrolTask(s).orders,/Take mail/)
  const before=structuredClone(s)
  assert.equal(order(s,'takeMail'),false)
  assert.deepEqual(s,before)
  s.time++
  assert.doesNotMatch(patrolTask(s).orders,/Lark out of reach|Lark ·|Take mail/)
})

test('Orders retire Lark’s range after accepting at the inclusive deadline',()=>{
  const s=mackenzie(true)
  Object.assign(s,{time:900,x:1400,y:2900})
  assert.match(patrolTask(s).orders,/Lark · 400 m away/)
  assert.equal(order(s,'takeMail'),true)
  const {orders}=patrolTask(s)
  assert.match(orders,/Island mail aboard/)
  assert.doesNotMatch(orders,/Lark ·|Take mail/)
})

for(const choice of ['pass','deliver','keep'])test('Mackenzie · replay voluntary mail · '+choice,()=>{
  let raw=m.slots[m.startSlot]
  const store={getItem:()=>raw,setItem:(_,v)=>{raw=v}}
  const career=nextCaptain(loadCaptain(store).career,'explore',true)
  const {state:s,inputs}=prepareDeparture(career)
  while(!canTakeMail(s)&&s.time<900&&!s.result)advance(s,s.time+1)
  assert.ok(canTakeMail(s))
  const at=s.time
  assert.ok(saveCaptain(career,s,inputs,raw,store).ok)
  const original=loadCaptain(store).replay.state
  if(choice!=='pass'){
    assert.ok(order(s,'takeMail'))
    record(inputs,s,'takeMail')
    assert.deepEqual(s.goal,original.goal)
    for(const key of ['time','targetSpeed','targetDepth','targetHeading'])assert.equal(s[key],original[key])
    assert.ok(saveCaptain(career,s,inputs,raw,store).ok)
    assert.match(campaignHint(loadCaptain(store)),/Island mail aboard/)
    assert.ok(!decodeBattle(JSON.parse(raw).journal,'explore',false,false,true))
  }
  const restored=loadCaptain(store).replay.state
  assert.deepEqual(restored,s)
  advance(restored,901)
  assert.equal(restored.battle.career.pickup?.at,choice==='pass'?undefined:at)
  if(choice==='keep'){
    order(restored,'speed',0)
    advance(restored,2700)
    assert.ok(endCaptain(career,restored,raw,store).ok)
  }else{
    order(restored,'guide')
    advance(restored,2700)
    const arrival=settleCaptain(career,restored,raw,store)
    assert.ok(arrival.ok)
    assert.ok(endCaptain(arrival.career,null,raw,store).ok)
  }
  const final=loadCaptain(store).career
  assert.equal(final.ending.collectedAt,choice==='pass'?null:at)
  assert.equal(serviceLedger(final).assisted,choice==='deliver'?2:1)
})

test('Mackenzie can return to Lark after separation without an automatic pickup',()=>{
  const s=mackenzie(true)
  advance(s,609)
  checkCue(s,false)
  assert.equal(order(s,'takeMail'),false)
  order(s,'heading',180)
  advance(s,730)
  checkCue(s,false)
  advance(s,731)
  checkCue(s,true)
  assert.ok(!s.battle.career.pickup)
  assert.equal(order(s,'takeMail'),true)
  assert.equal(s.battle.career.pickup.at,731)
  assert.equal(order(s,'takeMail'),false)
})
