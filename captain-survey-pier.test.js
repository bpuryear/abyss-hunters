import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadCaptain,nextCaptain,saveCaptain,settleCaptain,endCaptain} from './captain-save.js'
import {campaignHint,prepareDeparture} from './captain-flow.js'
import {canTakeSupplies,optionalSupplies,pierSite,ceasefireAt,morrowWindow} from './captain-calendar.js'
import {serviceLedger} from './captain-review.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {patrolTask} from './patrol-task.js'
import {record} from './single-check.js'

const {port}=JSON.parse(readFileSync(new URL('./docs/evidence/morrow-history/report.json',import.meta.url)))
function advance(s,t){
  while(!s.result&&s.time<t){step(s);respond(s)}
  assert.equal(s.time,t)
}

function report(mission='survey',scheduled=true){
  let raw=port
  const store={getItem:()=>raw,setItem:(_,v)=>{raw=v}}
  const career=nextCaptain(loadCaptain(store).career,mission,mission==='explore')
  if(!scheduled)career.events=career.events.filter(e=>e!==morrowWindow)
  const {state:s,inputs}=prepareDeparture(career,true)
  function command(k,v){
    assert.notEqual(order(s,k,v),false)
    record(inputs,s,k,v)
  }
  function reload(){
    assert.ok(saveCaptain(career,s,inputs,raw,store).ok)
    const saved=loadCaptain(store)
    assert.deepEqual(saved.replay.state,s)
    return saved
  }
  advance(s,480)
  if(mission==='explore')command('volunteerSurvey')
  command('speed',0)
  advance(s,548)
  assert.equal(optionalSupplies(s),undefined)
  advance(s,549)
  assert.equal(s.battle.career.survey.at,549)
  return {s,store,command,reload}
}

test('Volunteer reports and legacy departures never open West Pier',()=>{
  for(const [mission,scheduled,legacy] of [['explore',true],['survey',false],['survey',true,true]]){
    const s=report(mission,scheduled).reload().replay.state
    if(legacy)s.battle.career.legacy=true
    Object.assign(s,{x:pierSite.x,y:pierSite.y})
    assert.equal(optionalSupplies(s),undefined)
    assert.equal(order(s,'takeSupplies'),false)
  }
})

test('The request respects remaining travel time and the inclusive pickup limits',()=>{
  const {s}=report()
  for(const [time,distance,visible,allowed] of [
    [1199,417,false,false],[1199,416,true,false],[1200,400,true,true],[1201,0,false,false]
  ]){
    const boat=structuredClone(s)
    Object.assign(boat,{time,x:pierSite.x+distance,y:pierSite.y})
    assert.equal(!!optionalSupplies(boat),visible)
    assert.equal(order(boat,'takeSupplies',1),false)
    assert.equal(order(boat,'takeSupplies'),allowed)
  }
})

test('Passing West Pier without accepting leaves the weather report alone',()=>{
  const {s,command,reload}=report()
  command('heading',270)
  command('speed',9)
  for(let t=550;t<=977;t++){
    advance(s,t)
    assert.equal(canTakeSupplies(s),t>=967&&t<=976)
  }
  assert.equal(order(s,'takeSupplies'),false)
  assert.equal(reload().replay.state.battle.career.suppliesAt,undefined)
})

for(const route of ['direct','delivery','at sea']){
  test('Assigned survey · '+route,()=>{
    const {s,command,reload,store}=report()
    assert.ok(optionalSupplies(s))
    assert.equal(order(s,'takeSupplies'),false)
    reload()
    const outcome={reportedAt:549}
    if(route!=='direct'){
      command('heading',270)
      command('speed',9)
      advance(s,972)
      const before=reload().replay.state
      assert.ok(canTakeSupplies(before))
      command('takeSupplies')
      outcome.suppliesAt=972
      for(const key of ['time','targetHeading','targetSpeed','targetDepth','goal'])
        assert.deepEqual(s[key],before[key])
      assert.equal(optionalSupplies(s),undefined)
      assert.equal(order(reload().replay.state,'takeSupplies'),false)
    }
    const away=route==='at sea'
    if(away){
      command('speed',0)
      advance(s,ceasefireAt-1)
    }else command('guide')
    const saved=reload(),state=saved.replay.state
    assert.equal(serviceLedger(saved.career).followupAssists,0)
    const time=away?ceasefireAt:route==='direct'?1088:1604
    advance(state,time)
    if(away){
      assert.equal(state.result,'ceasefire')
      assert.ok(endCaptain(saved.career,state,saved.raw,store).ok)
    }else{
      assert.equal(state.result,'win')
      assert.equal(state.goal.name,'East exit')
      assert.ok(settleCaptain(saved.career,state,saved.raw,store).ok)
      const arrival=loadCaptain(store)
      assert.deepEqual(arrival.career.secondReport,{time,...outcome})
      if(route==='delivery'){
        for(const fields of [{reportedAt:null},{reportedAt:59},{reportedAt:973},{suppliesAt:549},{suppliesAt:548},{suppliesAt:1201},
          {suppliesAt:972.5},{suppliesAt:null},{collectedAt:549}]){
          const invalid=structuredClone(arrival.career)
          Object.assign(invalid.secondReport,fields)
          assert.equal(endCaptain(invalid,null,arrival.raw,store).reason,'invalid')
          assert.equal(store.getItem(),arrival.raw)
        }
      }
      assert.ok(endCaptain(arrival.career,null,arrival.raw,store).ok)
    }
    const final=loadCaptain(store).career
    assert.deepEqual(final.ending,{location:away?'sea':'port',...outcome})
    const {assigned,completed,assisted,followupAssists}=serviceLedger(final)
    assert.deepEqual([assigned,completed,assisted,followupAssists],[1,1,0,Number(route==='delivery')])
  })
}

test('Survey pickup survives the East diversion in the resume preview without hiding the hold restriction',()=>{
  const {s,command,reload}=report()
  advance(s,550)
  command('heading',255)
  command('speed',9)
  advance(s,960)
  assert.match(patrolTask(s).orders,/West Pier · In range/)
  command('takeSupplies')
  const loaded=reload()
  assert.equal(campaignHint(loaded).match(/Supplies aboard/g)?.length,1)
  assert.match(patrolTask(s).orders,/Survey credited.*one West Pier assist/)
  command('speed',0)
  advance(s,1800)
  const hint=campaignHint(reload())
  assert.match(hint,/Report sent · Supplies aboard/)
  assert.match(hint,/East exit selected · Closed/)
  assert.doesNotMatch(hint,/recorder/i)
})
