import {sightingRecord,warHint} from './captain-flow.js'
import {reportEvent} from './report-events.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol,startWarPatrol} from './captain-patrol.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {reviewFrame} from './review.js'
import {watchEntries} from './watch-history.js'
import {record} from './single-check.js'
import {saveWar,loadCaptain} from './captain-save.js'
import {availableOrders,displacement,tourOver,warReport} from './war-patrol.js'
import {careerTask} from './captain-watch.js'

const career={version:2,name:'Clarke',seed:7}
function departure(slot,mission){
  return {state:startWarPatrol(slot,mission),inputs:[[0,'ocean207-2',0,'manual']]}
}
function patrol(mission,second=false){
  return {state:startCareerPatrol(mission,second,7),inputs:[[0,'ocean207-2',0,'manual']]}
}
function wait({state:s,review},seconds){
  while(seconds-->0&&!s.result){
    step(s)
    if(!s.result)respond(s)
    review?.push(reviewFrame(s))
  }
}
function issue({state:s,inputs},key,value=null){
  if(key==='select')s.battle.selected=value
  else assert.notEqual(order(s,key,value),false)
  record(inputs,s,key,value)
}
function sight(mission){
  const p=patrol(mission)
  issue(p,'survey','Sonar')
  wait(p,12)
  assert.equal(p.state.battle.seen164.C05,true)
  issue(p,'select','C05')
  return p
}
function submit({state:s,inputs}){
  assert.equal(order(s,'submitSighting','C05'),true)
  record(inputs,s,'submitSighting','C05')
}
function slot(commander=career){
  let raw=null
  const storage={getItem:()=>raw,setItem:(_,data)=>raw=data}
  function save({state,inputs},previous=[]){
    return saveWar(commander,previous,state,inputs,raw,storage)
  }
  function reload(p,previous){
    assert.ok(save(p,previous).ok)
    const restored=loadCaptain(storage)
    assert.ok(!restored.error)
    return restored
  }
  function home(p,previous){
    issue(p,'guide')
    wait(p,2000)
    assert.equal(p.state.result,'win')
    return reload(p,previous)
  }
  return {save,reload,home}
}

for(const mission of ['raider','sweep']){
  test(mission+' keeps the original Fleet receipt in Watch through a track refresh, log turnover and Continue',()=>{
    for(const sent of [false,true]){
      const p=patrol(mission),s=p.state
      p.review=[reviewFrame(s)]
      issue(p,'survey','Sonar')
      wait(p,17)
      issue(p,'select','C05')
      if(sent)submit(p)
      issue(p,'speed',0)
      wait(p,23)
      issue(p,'updateContact','C05')
      wait(p,12)
      assert.equal(s.battle.reports166[0].time,52)
      assert.deepEqual(s.battle.career.sighting,sent?{id:'C05',observed:12,time:17}:undefined)

      const accepted=/Fleet.*Kelda.*accepted/
      function check({state,review},last){
        const {lines,times}=watchEntries(state,last,review)
        assert.deepEqual(times.filter((_,i)=>accepted.test(lines[i])),sent&&last>=17?[17]:[])
        if(sent&&last>=17)assert.match(lines.find(line=>accepted.test(line)),/accepted.*00:12/)
      }
      wait(p,16019-s.time)
      if(sent)assert.match(s.log.at(-1),accepted)
      check(p,16019)
      wait(p,1)
      assert.equal(s.time,16020)
      assert.match(s.log[0],/Puffin/)
      assert.ok(!s.log.some(line=>accepted.test(line)))
      assert.deepEqual(s.battle.career.engagements,[])
      const storage=slot(),{raw,replay}=storage.save(p)
      for(const last of [16,17,16020]){
        check(p,last)
        check(replay,last)
      }
      assert.deepEqual(replay.state,s)
      assert.equal(storage.save(replay).raw,raw)
    }
  })

  test(mission+' distinguishes a notebook entry from a submitted sighting at the same return time',()=>{
    const notebook=slot(),submitted=slot()
    const first=notebook.home(sight(mission))
    assert.ok(!first.reports[0].sighting)
    assert.deepEqual(availableOrders([],first.reports[0]),['wolf','raider','sweep'])
    assert.equal(notebook.save(patrol('pursuit',true),first.journal).reason,'invalid')

    const p=sight(mission)
    submit(p)
    const resumed=submitted.reload(p).replay
    assert.equal(order(resumed.state,'submitSighting','C05'),false)
    const returned=submitted.home(resumed)
    const [report]=returned.reports
    assert.equal(report.time,first.reports[0].time)
    assert.doesNotMatch(warHint(first),/Pursue Kelda/)
    assert.match(warHint(returned),/Pursue Kelda.*3-minute Fleet track starting at departure/)
    for(const change of [{exit:null},{sunk:['C05']},{service:{...report.service,repairs:['C05']}},
      {service:{...report.service,delay:86400}}]){
      assert.doesNotMatch(warHint({...returned,reports:[{...report,...change}]}),/Pursue Kelda/)
    }
    assert.doesNotMatch(warHint({...returned,reports:[report,report]}),/Pursue Kelda/)
    assert.deepEqual(report.sighting,{time:12,id:'C05',observed:12})
    assert.deepEqual(report.sunk,[])
    assert.deepEqual(report.damaged,[])
    assert.equal(displacement(report.sunk),0)
    assert.deepEqual(availableOrders([],report).sort(),['pursuit','sweep','wolf'])
    assert.ok(!availableOrders([],{...report,exit:null}).includes('pursuit'))
    assert.ok(!availableOrders([],{...report,service:{...report.service,repairs:['C05']}}).includes('pursuit'))
    assert.ok(!availableOrders(['C05'],{...report,sunk:['C05']}).includes('pursuit'))
    assert.equal(submitted.save(patrol('raider',true),returned.journal).reason,'invalid')
  })
}

test('pursuit opens with a live Fleet report but needs a fresh observation for the final return',()=>{
  const {home,reload}=slot()
  const p=sight('sweep')
  wait(p,5)
  submit(p)
  const first=home(p)
  assert.deepEqual(first.reports[0].sighting,{time:17,id:'C05',observed:12})
  const next=reload(departure(first,'pursuit'),first.journal).replay
  const s=next.state
  assert.equal(careerTask(s).task,'Sink Kelda')
  assert.equal(s.battle.seen164.C05,true)
  assert.equal(s.battle.reportUntil.C05,180)
  issue(next,'select','C05')
  assert.equal(order(s,'submitSighting','C05'),false)
  issue(next,'updateContact','C05')
  wait(next,12)
  submit(next)
  const last=home(next,first.journal)
  assert.deepEqual(last.reports[1].sighting,{time:12,id:'C05',observed:12})
  assert.equal(tourOver(last.reports),true)
  assert.equal(last.replay,null)
  assert.equal(displacement(last.reports.flatMap(r=>r.sunk)),0)
})

test('traffic, mismatched selection and expired reports cannot produce a sighting or a forged save',()=>{
  const p=sight('sweep'),s=p.state
  issue(p,'select','P8')
  assert.equal(order(s,'submitSighting','P8'),false)
  assert.equal(order(s,'submitSighting','C05'),false)
  const forged={...p,inputs:[...p.inputs,[s.time,'submitSighting','C05']]}
  assert.equal(slot().save(forged).reason,'invalid')
  issue(p,'select','C05')
  wait(p,180)
  assert.ok(!s.battle.seen164.C05)
  assert.equal(order(s,'submitSighting','C05'),false)
  assert.ok(!warReport(s).sighting)
})

test('a refreshed Fleet report only interrupts for the actual loss of contact',()=>{
  const p=patrol('pursuit',true)
  issue(p,'select','C05')
  issue(p,'updateContact','C05')
  wait(p,180)
  assert.equal(reportEvent(p.state),'')
  assert.equal(p.state.battle.reportUntil.C05,192)
  wait(p,12)
  assert.equal(reportEvent(p.state),'Kelda · Report expired')
  assert.equal(p.state.battle.selected,null)
})

test('a notebook and a submitted report change only the available lead at the next departure',()=>{
  for(const mission of ['sweep','raider']){
    const departures=[]
    for(const choice of ['notebook','sent','retry']){
      const storage=slot(),p=sight(mission)
      if(choice!=='notebook')submit(p)
      const checkpoint=storage.reload(p)
      if(choice==='retry'){
        assert.equal(order(checkpoint.replay.state,'submitSighting','C05'),false)
        assert.equal(storage.reload(checkpoint.replay).raw,checkpoint.raw)
      }
      const home=storage.home(checkpoint.replay)
      const task=availableOrders([],home.reports[0])[1]
      const next=storage.reload(departure(home,task),home.journal)
      departures.push(next)
    }
    const [kept,sent,retry]=departures
    assert.equal(sent.raw,retry.raw)
    assert.equal(kept.reports[0].stamp,sent.reports[0].stamp)
    const baseline=kept.replay.state,follow=sent.replay.state
    assert.equal(baseline.battle.career.mission,'raider')
    assert.equal(follow.battle.career.mission,'pursuit')
    assert.equal(baseline.battle.seen164.C05,undefined)
    assert.equal(follow.battle.reportUntil.C05,180)
    assert.deepEqual(follow.contacts,baseline.contacts)
    assert.deepEqual(follow.battle.convoy,baseline.battle.convoy)
    assert.equal(follow.battle.ammo,baseline.battle.ammo)
    assert.equal(follow.battle.selected,null)
    wait(sent.replay,180)
    assert.equal(follow.battle.seen164.C05,undefined)
    assert.equal(reportEvent(follow),'Kelda · Report expired')
    assert.deepEqual(slot().reload(sent.replay,sent.journal.slice(0,1)).replay.state,follow)
  }
})

test('port keeps observation and acceptance distinct across midnight and delayed service',()=>{
  assert.equal(sightingRecord({observed:12,time:12}),'Kelda sighting accepted · 06:00:12 UTC')
  const report={observed:12,time:17}
  assert.equal(sightingRecord(report),'Kelda sighting accepted · 06:00:17 UTC · Observed 06:00:12 UTC')
  assert.equal(sightingRecord(report,86400+3600.5),'Kelda sighting accepted · 07:00:17 UTC · Observed 07:00:12 UTC')
  assert.equal(sightingRecord(report,86400+64800-15),
    'Kelda sighting accepted · 20 Jun 00:00:02 UTC · Observed 23:59:57 UTC')
  assert.equal(sightingRecord({observed:64801,time:64804}),
    'Kelda sighting accepted · 19 Jun 00:00:04 UTC · Observed 19 Jun 00:00:01 UTC')
})

for(const [seed,search] of [[7,12],[8,48],[10,24]]){
  test('Free patrol '+seed+' · Fleet saves search time without granting a launch or credit',()=>{
    function locate(p){
      for(let i=0;i<5&&!p.state.battle.seen164.C05;i++){
        issue(p,'survey','Sonar')
        wait(p,12)
      }
      assert.equal(p.state.battle.seen164.C05,true)
      issue(p,'select','C05')
    }
    function east(p){
      const s=p.state
      issue(p,'heading',20)
      while(!s.result&&s.time<2000&&Math.hypot(s.goal.x-s.x,s.goal.y-s.y)>220)wait(p,1)
      assert.ok(s.time<2000)
      if(!s.result)issue(p,'speed',0)
      wait(p,600)
      assert.equal(s.result,'win')
    }
    const times=[]
    for(const send of [false,true]){
      const store=slot({...career,seed})
      const free={state:startCareerPatrol('sweep',false,seed),inputs:[[0,'ocean207-2',0,'manual']]}
      locate(free)
      if(send)submit(free)
      east(free)
      const first=store.reload(free)
      times.push(first.reports[0].time)
      const next=departure(first,send?'pursuit':'raider')
      const b=next.state.battle
      assert.equal(!!b.seen164.C05,send)
      assert.equal(b.selected,null)
      locate(next)
      issue(next,'prepare','heavy')
      wait(next,24)
      assert.equal(next.state.time,send?24:24+search)
      assert.equal(b.ammo,6)
      assert.equal(b.career.heavySpent,false)
      issue(next,'fire')
      assert.equal(b.ammo,5)
      assert.equal(b.career.heavySpent,true)
      wait(next,36)
      assert.deepEqual(warReport(next.state).sunk,['C05'])
      east(next)
      const final=store.reload(next,first.journal)
      assert.deepEqual(final.reports.map(r=>r.sunk),[[],['C05']])
      assert.equal(displacement(final.reports.flatMap(r=>r.sunk)),8400)
      assert.ok(tourOver(final.reports))
    }
    assert.equal(times[0],times[1])
  })
}
