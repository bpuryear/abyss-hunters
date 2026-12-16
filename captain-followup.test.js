import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {nextCaptain,loadCaptain,saveCaptain,endCaptain,settleCaptain} from './captain-save.js'
import {prepareDeparture,campaignHint} from './captain-flow.js'
import {commandReview,serviceLedger} from './captain-review.js'
import {optionalSupplies,canTakeSupplies,pierSite,ceasefireAt} from './captain-calendar.js'
import {order,step} from './sim.js'
import {record} from './single-check.js'
import {respond} from './combat-watch.js'
import {patrolTask} from './patrol-task.js'
import {startCareerPatrol} from './captain-patrol.js'

const trace=JSON.parse(readFileSync(new URL('./docs/evidence/recorder-recovery/reid.json',import.meta.url)))
function departure(mission='recovery'){
  let raw=trace.slots[trace.startSlot]
  const store={getItem:()=>raw,setItem:(_,v)=>{raw=v}}
  const career=nextCaptain(loadCaptain(store).career,mission)
  const {state:s,inputs}=prepareDeparture(career,true)
  function command(k,v){
    assert.notEqual(order(s,k,v),false)
    record(inputs,s,k,v)
  }
  function advance(t){
    while(!s.result&&s.time<t){step(s);respond(s)}
    assert.equal(s.time,t)
  }
  function checkpoint(){
    assert.ok(saveCaptain(career,s,inputs,raw,store).ok)
    const restored=loadCaptain(store)
    assert.deepEqual(restored.replay.state,s)
    return restored
  }
  return {career,s,store,command,advance,checkpoint}
}

test('Only after recovery, within the circle, through the last second, once',()=>{
  for(const [mission,at,time,distance,allowed] of [
    ['replacement',500,900,0,false],['explore',null,900,0,false],
    ['recovery',null,900,0,false],['recovery',590,1200,401,false],
    ['recovery',590,1201,0,false],['recovery',590,1200,400,true]
  ]){
    const {s}=departure(mission)
    Object.assign(s,{time,x:pierSite.x+distance,y:pierSite.y})
    if(at)s.battle.career.pickup.at=at
    const before=structuredClone(s)
    assert.equal(order(s,'takeSupplies',1),false)
    assert.equal(order(s,'takeSupplies'),allowed)
    if(allowed){
      assert.equal(s.battle.career.suppliesAt,1200)
      assert.equal(order(s,'takeSupplies'),false)
      assert.equal(optionalSupplies(s),undefined)
    }else assert.deepEqual(s,before)
  }
})

for(const take of [true,false])for(const returnHome of [true,false]){
  test('Reid · '+(take?'take':'pass')+' · '+(returnHome?'deliver':'still at sea'),()=>{
    const {career,s,store,command,advance,checkpoint}=departure()
    advance(576)
    command('speed',0)
    advance(608)
    assert.equal(s.battle.career.pickup.at,590)
    assert.ok(optionalSupplies(s))
    assert.equal(order(s,'takeSupplies'),false)
    command('heading',108)
    command('speed',9)
    advance(768)
    assert.ok(canTakeSupplies(s))
    const prior=checkpoint()
    const before=prior.replay.state
    if(take)command('takeSupplies')
    const saved=checkpoint()
    assert.equal(serviceLedger(saved.career).followupAssists,0)
    if(take){
      assert.equal(order(saved.replay.state,'takeSupplies'),false)
      assert.equal(saved.replay.state.battle.career.suppliesAt,768)
    }
    assert.equal(campaignHint(saved).includes('Recorder + supplies aboard'),take)
    assert.deepEqual(s.goal,before.goal)
    for(const k of ['time','targetHeading','targetSpeed','targetDepth'])assert.equal(s[k],before[k])
    const restored=saved.replay.state
    if(returnHome)order(restored,'guide')
    else order(restored,'speed',0)
    while(!restored.result&&restored.time<ceasefireAt){step(restored);respond(restored)}
    if(returnHome){
      assert.equal(restored.result,'win')
      const port=settleCaptain(career,restored,store.getItem(),store)
      assert.ok(port.ok)
      const reloaded=loadCaptain(store)
      assert.ok(reloaded.inPort)
      assert.equal(serviceLedger(reloaded.career).followupAssists,Number(take))
      assert.equal(commandReview(reloaded.career).includes('West Pier assist'),take)
      assert.ok(endCaptain(reloaded.career,null,reloaded.raw,store).ok)
    }else assert.ok(endCaptain(career,restored,store.getItem(),store).ok)
    const final=loadCaptain(store).career
    assert.equal(final.ending.collectedAt,590)
    assert.equal(final.ending.suppliesAt,take?768:undefined)
    const review=commandReview(final)
    assert.equal(review.includes('West Pier assist'),take&&returnHome)
    for(const c of [final,loadCaptain(store).career]){
      const beforeReview=structuredClone(c)
      assert.equal(commandReview(c),review)
      const {completed,assisted,followupAssists}=serviceLedger(c)
      assert.deepEqual([completed,assisted,followupAssists],[Number(returnHome),0,Number(take&&returnHome)])
      assert.deepEqual(c,beforeReview)
    }
    const earlier=loadCaptain({getItem:()=>prior.raw})
    assert.equal(serviceLedger(earlier.career).followupAssists,0)
    assert.ok(canTakeSupplies(earlier.replay.state))
  })
}

test('Existing Reid reports retain their single cargo and reject impossible follow-up times',()=>{
  for(const raw of Object.values(trace.slots)){
    const store={getItem:()=>raw,setItem:()=>assert.fail('Invalid report written')}
    const {career}=loadCaptain(store)
    assert.equal(career.secondReport?.suppliesAt,undefined)
    assert.equal(serviceLedger(career).followupAssists,0)
    if(!career.secondReport||career.ending||career.waiting)continue
    for(const suppliesAt of [566,1201,601.5,null]){
      career.secondReport.suppliesAt=suppliesAt
      assert.equal(endCaptain(career,null,raw,store).reason,'invalid')
    }
  }
})

test('Reid restores the announced statement with cargo and exit intact',()=>{
  const {command,advance,checkpoint}=departure()
  advance(576)
  command('speed',0)
  advance(608)
  command('heading',108)
  command('speed',9)
  advance(768)
  command('takeSupplies')
  command('speed',0)
  for(const [t,left] of [[2399,null],[2400,'05:00'],[2699,'00:01']]){
    advance(t)
    const slot=checkpoint(),state=slot.replay.state
    const {orders,deadline}=patrolTask(state)
    assert.match(deadline,/Return via .* exit · 12 s/)
    assert.match(orders,/Return to Faslane to deliver both/)
    for(const text of [orders,campaignHint(slot)]){
      assert.match(text,/Recorder \+ supplies aboard/)
      assert.doesNotMatch(text,/ceasefire|ratified/i)
      if(left)assert.ok(text.includes('Reykjavík statement expected 06:45 UTC · '+left),text)
      else assert.doesNotMatch(text,/statement expected/)
    }
    state.battle.career.legacy=true
    assert.doesNotMatch(campaignHint(slot)+patrolTask(state).orders,/statement expected/)
  }
})

test('The statement follows 19 June UTC even on an extended first patrol',()=>{
  const s=startCareerPatrol('ferry')
  for(const t of [2400,86400+2399,86400+2400,86400+2700]){
    s.time=t
    assert.equal(patrolTask(s).orders.includes('statement expected'),t===86400+2400)
  }
})
