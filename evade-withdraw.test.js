import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {forecast,order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {record,encodeBattle,decodeBattle} from './single-check.js'
import {watchEntries} from './watch-history.js'
import {battleAdvice} from './launch-panel.js'
import {updateCrew} from './patch-ui.js'

for(const withdraw of [false,true])test('Wolf · Evade ends during the hunt '+(withdraw?'after Break off':'without withdrawal'),()=>{
  const s=startCareerPatrol('wolf',false,7),b=s.battle
  const inputs=[[0,'ocean207-2',0,'manual']]
  function until(time,state=s){
    while(state.time<time&&!state.result){step(state);respond(state)}
    assert.equal(state.time,time)
  }
  function issue(key,value=null){
    if(key==='select')b.selected=value
    else assert.equal(order(s,key,value),true,key)
    record(inputs,s,key,value)
  }
  function shoot(id){
    issue('select',id)
    issue('prepare','single')
    until(s.time+4)
    issue('fire')
  }
  issue('survey','Sonar')
  until(12)
  shoot('C05')
  for(let i=0;i<3;i++){
    issue('survey','Sonar')
    until(s.time+12)
  }
  shoot('C04')
  until(134)
  const helm=()=>[s.targetHeading,s.targetDepth,s.targetSpeed]
  const original=helm()
  issue('evade')
  until(160)
  if(withdraw)issue('breakOff')
  until(174)
  // Exercise a ready tube separately so both HUD paths have identical shots.
  const probe=structuredClone(s)
  assert.equal(order(probe,'prepare','single'),!withdraw)
  for(const time of [178,179]){
    until(time)
    until(time,probe)
    assert.equal(order(probe,'fire'),!withdraw&&time===179)
    assert.equal(probe.battle.ammo,!withdraw&&time===179?3:4)
    assert.deepEqual(helm(),original)
    assert.deepEqual([b.ammo,!!b.career.heavySpent,!!b.vlsSpent],[4,false,false])
    assert.equal(b.flight.phase,'hunt')
    assert.equal(b.incoming.phase,'miss')
    const ui={},get=id=>ui[id]??={}
    updateCrew(s,forecast(s),get,get)
    const {alert,lines}=battleAdvice(s)
    assert.equal(ui.crewCall.hidden,false)
    assert.equal(ui.crewTask.textContent,alert.title)
    assert.equal(ui.breakOff.hidden,withdraw)
    assert.equal(alert.action,withdraw?undefined:'breakOff')
    if(time===178){
      assert.equal(ui.crewReceipt.hidden,false)
      assert.match(ui.crewReceipt.textContent,/Torpedo missed Sable/)
    }
    const crew=[ui.crewTask.textContent,ui.crewCost.textContent,ui.crewReceipt.hidden?'':ui.crewReceipt.textContent].join(' ')
    const brief=[alert.title,alert.detail,...lines].join(' ')
    for(const text of [crew,brief]){
      assert.match(text,/Helicopter .*hunting/)
      if(time===178){
        assert.match(text,/Torpedo missed Sable/)
        if(withdraw){
          assert.match(text,/Evade ends in 1s/)
          assert.doesNotMatch(text,/Evade blocks|launch hold lifted|launches resume/i)
        }else assert.match(text,/Evade blocks Sable’s launches · 1s left/)
      }
      if(withdraw)assert.match(text,/until port/)
    }
    const raw=encodeBattle(s,inputs)
    const restored=decodeBattle(raw,'wolf')
    assert.deepEqual(restored.state,s)
    assert.equal(encodeBattle(restored.state,restored.inputs),raw)
    const notice=withdraw?'Sable · Evade ended. Launches locked until port.':'Sable · Launch hold lifted.'
    for(const {lines,times} of [watchEntries(s,time),watchEntries(restored.state,time,restored.review)]){
      assert.deepEqual(lines.filter((_,i)=>times[i]===179),time===179?[notice]:[])
    }
  }
})
