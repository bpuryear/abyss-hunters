import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {nextCaptain,loadCaptain,saveCaptain,endCaptain,settleCaptain} from './captain-save.js'
import {prepareDeparture,campaignHint} from './captain-flow.js'
import {serviceLedger} from './captain-review.js'
import {optionalSupplies,canTakeSupplies,pierSite,ceasefireAt} from './captain-calendar.js'
import {order,step} from './sim.js'
import {record} from './single-check.js'
import {respond} from './combat-watch.js'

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
    const before=checkpoint().replay.state
    if(take)command('takeSupplies')
    const saved=checkpoint()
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
      assert.ok(endCaptain(port.career,null,port.raw,store).ok)
    }else assert.ok(endCaptain(career,restored,store.getItem(),store).ok)
    const final=loadCaptain(store).career
    assert.equal(final.ending.collectedAt,590)
    assert.equal(final.ending.suppliesAt,take?768:undefined)
    assert.equal(serviceLedger(final).completed,Number(returnHome))
  })
}

test('Existing Reid reports retain their single cargo and reject impossible follow-up times',()=>{
  for(const raw of Object.values(trace.slots)){
    const store={getItem:()=>raw,setItem:()=>assert.fail('Invalid report written')}
    const {career}=loadCaptain(store)
    assert.equal(career.secondReport?.suppliesAt,undefined)
    if(!career.secondReport||career.ending||career.waiting)continue
    for(const suppliesAt of [566,1201,601.5,null]){
      career.secondReport.suppliesAt=suppliesAt
      assert.equal(endCaptain(career,null,raw,store).reason,'invalid')
    }
  }
})
