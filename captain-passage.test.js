import {comparePassages,passageMarkup} from './passage-review.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadCaptain,nextCaptain,saveCaptain,settleCaptain,endCaptain,stayCaptain,waitCaptain} from './captain-save.js'
import {startCareerPatrol} from './captain-patrol.js'
import {ferryUpdate,morrowPosition,morrowSchedule,westReserved} from './captain-calendar.js'
import {campaignHistory} from './captain-timeline.js'
import {serviceLedger} from './captain-review.js'
import {record} from './single-check.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

const prior=JSON.parse(readFileSync(new URL('./docs/evidence/morrow-history/report.json',import.meta.url)))
function storage(raw=prior.port){
  return {getItem:()=>raw,setItem:(key,value)=>{raw=value}}
}
function advance(s,to){
  while(!s.result&&s.time<to){step(s);respond(s)}
}
function launch(mission='survey',sent=true){
  const store=storage(),first=loadCaptain(store).career
  const career=nextCaptain(first,mission),s=startCareerPatrol(mission,false,8,true)
  const inputs=[[0,'ocean207-2',0,'manual']]
  function helm(key,value){
    order(s,key,value)
    record(inputs,s,key,value)
  }
  if(sent){
    helm('heading',22)
    advance(s,480)
  }
  helm('speed',0)
  return {s,career,store,inputs,helm}
}

test('Morrow interrupts a real West return and the same helm recovers across both boundaries',()=>{
  const {s,career,store,inputs,helm}=launch()
  advance(s,1350)
  helm('selectExit')
  helm('guide')
  assert.equal(s.goal.name,'West exit')
  assert.equal(s.battle.career.survey.at,549)
  let replay
  for(const time of [1499,1500,1890,2219,2220,2339,2340]){
    advance(s,time)
    if(replay){
      advance(replay,time)
      assert.deepEqual(replay,s)
    }
    assert.equal(!!morrowPosition(s),time>=1500&&time<2340)
    assert.equal(westReserved(s),time>=2220&&time<2340)
    if(time===2219)assert.equal(s.battle.plan.seconds,177)
    if(time===2220||time===2339)assert.equal(s.battle.plan.seconds,0)
    if(time===2340)assert.equal(s.battle.plan.seconds,1)
    assert.ok(saveCaptain(career,s,inputs,store.getItem(),store).ok)
    replay=loadCaptain(store).replay.state
    if(time>=2219){
      const routes=comparePassages(replay)
      const html=passageMarkup(replay,routes)
      assert.equal(routes.current.finish,2549)
      assert.equal(html.includes("Morrow · 06:37–06:39 UTC · Holds reset"),time<2340)
      if(time===2219)assert.doesNotMatch(html,/33 s left/)
    }
    assert.deepEqual(replay,s)
  }
  advance(s,2700)
  advance(replay,2700)
  assert.deepEqual(replay,s)
  assert.equal(s.time,2549)
  const arrived=settleCaptain(career,s,store.getItem(),store)
  assert.ok(arrived.ok)
  assert.match(ferryUpdate(arrived.career),/Morrow cleared West/)
})

for(const choice of ['sent','missed','replacement','explore','stay']){
  test('Identical first return through the accord · '+choice,()=>{
    const sent=choice==='sent',stay=choice==='stay'
    const store=storage(),first=loadCaptain(store).career
    assert.equal(first.portReport.responder,'none')
    assert.equal(ferryUpdate(first),'')
    if(stay){
      assert.ok(stayCaptain(first,prior.port,store).ok)
      assert.match(ferryUpdate(loadCaptain(store).career),/Morrow stayed/)
      assert.ok(endCaptain(loadCaptain(store).career,null,store.getItem(),store).ok)
    }else{
      const {s,career,inputs}=launch(sent||choice==='missed'?'survey':choice,sent)
      advance(s,1499)
      assert.ok(saveCaptain(career,s,inputs,prior.port,store).ok)
      const replay=loadCaptain(store).replay.state
      advance(replay,2220)
      assert.equal(westReserved(replay),sent)
      assert.equal(passageMarkup(replay,comparePassages(replay)).includes("Morrow · 06:37"),sent)
      assert.equal(!!morrowPosition(replay),sent)
      advance(replay,2700)
      assert.ok(endCaptain(career,replay,store.getItem(),store).ok)
    }
    const final=loadCaptain(store).career,history=campaignHistory(final)
    assert.deepEqual(final.portReport,first.portReport)
    assert.equal(serviceLedger(final).assisted,0)
    assert.equal(serviceLedger(final).completed,Number(sent))
    assert.deepEqual(history.filter(e=>e.second>=86400&&e.source==='Morrow').map(e=>[e.second,e.title,e.west]),
      sent?[[87900,'Morrow sailed','normal'],[88620,'West reserved for Morrow','closed'],[88740,'Morrow cleared West','normal']]:
        [[87900,'Morrow stayed at Linden Roads','normal']])
    assert.deepEqual(campaignHistory(loadCaptain(store).career),history)
  })
}

test('A report before an early return advances the ferry only when port time advances',()=>{
  const {s,career,store,helm}=launch()
  advance(s,550)
  helm('guide')
  advance(s,2700)
  assert.ok(s.time<1500)
  const arrived=settleCaptain(career,s,prior.port,store)
  assert.match(ferryUpdate(arrived.career),/due to sail/)
  assert.ok(waitCaptain(arrived.career,arrived.raw,store).ok)
  assert.match(ferryUpdate(loadCaptain(store).career),/Morrow cleared West/)
})

test('Pre-window journals keep their original West access and never infer a sailing',()=>{
  const store=storage(prior.runs[0].complete.raw)
  const {career,replay:{state:s}}=loadCaptain(store)
  assert.equal(s.battle.career.survey.at,549)
  advance(s,1350)
  order(s,'selectExit')
  order(s,'guide')
  advance(s,2220)
  assert.equal(westReserved(s),false)
  assert.equal(s.battle.plan.seconds,178)
  advance(s,2700)
  assert.equal(s.time,2252)
  assert.equal(settleCaptain(nextCaptain(loadCaptain(storage()).career,'survey'),s,store.getItem(),store).ok,false)
  const arrived=settleCaptain(career,s,store.getItem(),store)
  assert.ok(arrived.ok)
  assert.equal(ferryUpdate(arrived.career),'')
  assert.equal(morrowSchedule(1200).length,3)
  assert.equal(morrowSchedule(1201).length,1)
})
