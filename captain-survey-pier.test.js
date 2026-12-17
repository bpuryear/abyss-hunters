import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadCaptain,nextCaptain,saveCaptain,settleCaptain,endCaptain} from './captain-save.js'
import {campaignHint,prepareDeparture} from './captain-flow.js'
import {canTakeSupplies,optionalSupplies,pierSite,ceasefireAt,morrowWindow,volunteerPierWindow} from './captain-calendar.js'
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

function report(mission='survey',omitEvent){
  let raw=port
  const store={getItem:()=>raw,setItem:(_,v)=>{raw=v}}
  const career=nextCaptain(loadCaptain(store).career,mission,mission==='explore')
  assert.equal(career.events.includes(volunteerPierWindow),mission==='explore')
  if(omitEvent)career.events=career.events.filter(e=>e!==omitEvent)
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

test('Earlier free patrols, unscheduled and legacy departures never open West Pier',()=>{
  for(const [mission,omitEvent,legacy] of [['explore',volunteerPierWindow],['survey',morrowWindow],['survey',null,true]]){
    const s=report(mission,omitEvent).reload().replay.state
    if(legacy)s.battle.career.legacy=true
    Object.assign(s,{x:pierSite.x,y:pierSite.y})
    assert.equal(optionalSupplies(s),undefined)
    assert.equal(order(s,'takeSupplies'),false)
  }
})

for(const mission of ['survey','explore'])test(mission+' · The request respects remaining travel time and the inclusive pickup limits',()=>{
  const {s}=report(mission)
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

for(const mission of ['survey','explore'])test(mission+' · Passing West Pier without accepting leaves the weather report alone',()=>{
  const {s,command,reload}=report(mission)
  command('heading',270)
  command('speed',9)
  for(let t=550;t<=977;t++){
    advance(s,t)
    assert.equal(canTakeSupplies(s),t>=967&&t<=976)
  }
  assert.equal(order(s,'takeSupplies'),false)
  assert.equal(reload().replay.state.battle.career.suppliesAt,undefined)
})

for(const mission of ['survey','explore'])for(const route of ['direct','delivery','at sea']){
  const voluntary=mission==='explore'
  test((voluntary?'Volunteer':'Assigned')+' survey · '+route,()=>{
    const {s,command,reload,store}=report(mission)
    assert.ok(optionalSupplies(s))
    assert.equal(order(s,'takeSupplies'),false)
    reload()
    const outcome=voluntary?{volunteeredAt:480,reportedAt:549}:{reportedAt:549}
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
      assert.deepEqual(arrival.career.secondReport,{time,exit:'East',...outcome})
      if(route==='delivery'){
        if(voluntary){
          const missing=structuredClone(arrival.career)
          delete missing.secondReport.volunteeredAt
          assert.equal(endCaptain(missing,null,arrival.raw,store).reason,'invalid')
          const old=structuredClone(arrival.career)
          old.events=old.events.filter(e=>e!==volunteerPierWindow)
          assert.equal(endCaptain(old,null,arrival.raw,store).reason,'invalid')
        }
        for(const fields of [{volunteeredAt:490},{reportedAt:null},{reportedAt:59},{reportedAt:973},{suppliesAt:549},{suppliesAt:548},{suppliesAt:1201},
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
    assert.deepEqual([assigned,completed,assisted,followupAssists],[Number(!voluntary),Number(!voluntary),Number(voluntary),Number(route==='delivery')])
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
