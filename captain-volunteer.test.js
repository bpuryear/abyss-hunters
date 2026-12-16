import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {nextCaptain,saveCaptain,loadCaptain,settleCaptain,endCaptain} from './captain-save.js'
import {startCareerPatrol} from './captain-patrol.js'
import {canVolunteer,westReserved} from './captain-calendar.js'
import {campaignHistory,serviceHistory} from './captain-timeline.js'
import {serviceLedger} from './captain-review.js'
import {record,decodeBattle} from './single-check.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

const {port}=JSON.parse(readFileSync(new URL('./docs/evidence/morrow-history/report.json',import.meta.url)))
const volunteer='volunteerSurvey'
function advance(s,t){
  while(!s.result&&s.time<t){step(s);respond(s)}
}
function launch(){
  let raw=port
  const store={getItem:()=>raw,setItem:(_,v)=>{raw=v}}
  const career=nextCaptain(loadCaptain(store).career,'explore')
  const s=startCareerPatrol('explore',false,8,true)
  const inputs=[[0,'ocean207-2',0,'manual']]
  order(s,'heading',22)
  record(inputs,s,'heading',22)
  advance(s,180)
  assert.ok(saveCaptain(career,s,inputs,port,store).ok)
  return {career,store,s,inputs}
}

test('Only a waiting ferry can ask a free patrol for weather. The last full minute counts.',()=>{
  for(const [mission,seed,window] of [['free',8,false],['explore',7,false],['explore',8,false],
    ['replacement',8,true],['survey',8,true]]){
    const s=startCareerPatrol(mission,false,seed,window)
    advance(s,180)
    const before=structuredClone(s)
    assert.equal(order(s,volunteer),false)
    assert.deepEqual(s,before)
  }
  const s=startCareerPatrol('explore',false,8,true)
  advance(s,179)
  assert.equal(order(s,volunteer),false)
  advance(s,180)
  assert.equal(order(s,volunteer,1),false)
  assert.equal(canVolunteer(s),true)
  advance(s,480)
  order(s,'speed',0)
  advance(s,1140)
  const late=structuredClone(s)
  advance(late,1141)
  assert.equal(order(late,volunteer),false)
  assert.equal(order(s,volunteer),true)
  advance(s,1199)
  assert.equal(s.battle.career.survey.at,undefined)
  advance(s,1200)
  assert.equal(s.battle.career.survey.at,1200)
})

for(const returned of [true,false])for(const choice of ['ignore','volunteer','miss']){
  test('Same free departure · '+choice+' · '+(returned?'return':'at sea'),()=>{
    const {store,career,s,inputs}=launch()
    const before=store.getItem(),sent=choice==='volunteer',accepted=choice!=='ignore'
    const {state:original}=loadCaptain(store).replay
    assert.deepEqual(original,s)
    if(accepted){
      assert.equal(order(s,volunteer),true)
      record(inputs,s,volunteer)
      const once=structuredClone(s)
      assert.equal(order(s,volunteer),false)
      assert.deepEqual(s,once)
      assert.deepEqual(s.goal,original.goal)
      assert.equal(s.goal.name,'West exit')
      for(const k of ['time','targetDepth','targetHeading','targetSpeed'])assert.equal(s[k],original[k])
      assert.ok(saveCaptain(career,s,inputs,before,store).ok)
      const loaded=loadCaptain(store)
      assert.deepEqual(loaded.replay.state,s)
      assert.equal(loaded.replay.inputs.filter(row=>row[1]===volunteer).length,1)
      assert.equal(decodeBattle(JSON.parse(loaded.raw).journal,'explore',false,false),null)
      assert.equal(loadCaptain({getItem:()=>before}).replay.state.battle.career.survey,undefined)
    }
    if(choice!=='miss')advance(s,480)
    order(s,'speed',0)
    record(inputs,s,'speed',0)
    advance(s,548)
    assert.ok(saveCaptain(career,s,inputs,store.getItem(),store).ok)
    const restored=loadCaptain(store).replay.state
    advance(restored,1201)
    advance(s,1201)
    assert.deepEqual(restored,s)
    assert.equal(s.battle.career.survey?.at,sent?549:undefined)
    assert.equal(s.log.filter(line=>line.includes('Morrow requests local weather')).length,1)
    if(returned){
      order(s,'selectExit')
      order(s,'guide')
      advance(s,2700)
      assert.equal(s.result,'win')
      const arrival=settleCaptain(career,s,store.getItem(),store)
      assert.ok(arrival.ok)
      assert.equal(serviceLedger(arrival.career).assisted,Number(sent))
      assert.ok(serviceHistory(arrival.career).every(e=>e.second<=86400+s.time))
      assert.ok(endCaptain(arrival.career,null,arrival.raw,store).ok)
    }else{
      advance(s,2220)
      assert.equal(westReserved(s),sent)
      advance(s,2700)
      assert.ok(endCaptain(career,s,store.getItem(),store).ok)
    }
    const {career:final}=loadCaptain(store)
    assert.equal(final.mission,'explore')
    assert.equal(final.ending.volunteeredAt,accepted?180:undefined)
    const {assigned,completed,assisted}=serviceLedger(final)
    assert.deepEqual([assigned,completed,assisted],[0,0,Number(sent)])
    const history=campaignHistory(final)
    assert.equal(history.filter(e=>e.title==='Volunteered for the survey').length,Number(accepted))
    assert.equal(history.filter(e=>e.title==='Morrow sailed').length,Number(sent))
    assert.equal(history.filter(e=>e.title==='Morrow stayed at Linden Roads').length,Number(!sent))
    assert.deepEqual(history.filter(e=>e.patrol===2).map(e=>e.title),[sent?'Weather report sent':accepted?'Survey window closed':'Second departure'])
  })
}

test('No credit can predate volunteering or skip the observation minute',()=>{
  const {s,store,career}=launch()
  assert.ok(order(s,volunteer))
  advance(s,2700)
  const prior=store.getItem()
  for(const [volunteeredAt,at] of [[179,549],[1141,null],[180,239],[180,1201],[180,548.5]]){
    Object.assign(s.battle.career.survey,{volunteeredAt,at})
    assert.equal(endCaptain(career,s,prior,store).ok,false)
    assert.equal(store.getItem(),prior)
  }
})
