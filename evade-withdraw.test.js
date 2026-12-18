import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {forecast,order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {record,encodeBattle,decodeBattle} from './single-check.js'
import {watchEntries} from './watch-history.js'
import {battleAdvice} from './launch-panel.js'
import {updateCrew} from './patch-ui.js'
import {warHint} from './captain-flow.js'

function wolf(petrelShot=56){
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
  until(petrelShot-4)
  shoot('C04')
  return {s,b,inputs,until,issue}
}

function checkPass(s,inputs,phase,primary,action){
  const raw=encodeBattle(s,inputs)
  const restored=decodeBattle(raw,'wolf')
  assert.deepEqual(restored.state,s)
  const hunt='Fleet · Helicopter hunting submarines'
  for(const {state,review} of [{state:s},restored]){
    const ui={},get=id=>ui[id]??={}
    updateCrew(state,forecast(state),get,get)
    const {alert,lines}=battleAdvice(state)
    assert.equal(state.battle.incoming.phase,phase)
    assert.equal(ui.crewCall.hidden,false)
    assert.match(ui.crewTask.textContent,primary)
    assert.match(alert?.title??lines[0],primary)
    assert.equal(alert?.action,action)
    assert.equal(!ui.evade.hidden,action==='evade')
    assert.equal(!ui.breakOff.hidden,action==='breakOff')
    assert.equal(!ui.huntExits.hidden,action==='breakOff')
    assert.equal(!ui.viewIncoming.hidden,phase==='confirmed')
    assert.equal(!ui.viewFlight.hidden,s.time>=136&&phase!=='confirmed')
    assert.equal(!ui.patch.hidden,phase==='hit')
    assert.equal(!ui.declinePatch.hidden,phase==='hit')
    const chart=[ui.crewTask,ui.crewCost,ui.crewReceipt].filter(el=>!el.hidden).map(el=>el.textContent).join(' ')
    const brief=[alert?.title,alert?.detail,...lines].join(' ')
    const hint=warHint({career:{name:'Reid'},replay:{state,review}})
    for(const text of [chart,brief,hint]){
      assert.match(text,primary)
      if(s.time<136)assert.doesNotMatch(text,/Helicopter/)
      else if(s.time<144)assert.match(text,/Helicopter overhead · Intent unknown/)
      else{
        assert.equal(text.split(hunt).length,2,text)
        if(phase!=='miss')assert.ok(text.search(primary)<text.indexOf(hunt),text)
      }
      if(action==='evade')assert.ok(text.includes('Evade within '+(state.battle.incoming.confirmed+24-s.time)+'s'),text)
      if(s.time<144)assert.doesNotMatch(text,/hunting|recall|routine helicopter/i)
      else assert.doesNotMatch(text,/Intent unknown/)
      if(phase==='miss')assert.match(text,/Break off.*Torpedo missed Sable/s)
      else assert.doesNotMatch(text,/Break off|withdrawal/i)
    }
    const watch=watchEntries(state,s.time,review)
    assert.deepEqual(watch.times.filter((_,i)=>watch.lines[i]===hunt+'.'),s.time<144?[]:[144])
  }
  assert.deepEqual(restored.state,s)
  assert.equal(encodeBattle(restored.state,restored.inputs),raw)
}

for(const evade of [true,false])test('Wolf · Fleet hunt through '+(evade?'Evade and miss':'ignored warning and patch decision'),()=>{
  const {s,inputs,until,issue}=wolf()
  until(134)
  checkPass(s,inputs,'confirmed',/Incoming torpedo/,'evade')
  if(evade)issue('evade')
  for(const time of [143,144,157]){
    until(time)
    checkPass(s,inputs,'confirmed',evade?/Sable evading/:/Incoming torpedo/,evade?undefined:'evade')
  }
  until(158)
  if(evade)checkPass(s,inputs,'miss',/Helicopter hunting/,'breakOff')
  else checkPass(s,inputs,'hit',/Torpedo hit Sable/)
})

test('Wolf · Fleet dispatch while Sonar still has only a possible torpedo',()=>{
  const {s,inputs,until}=wolf(76)
  for(const time of [143,144,153]){
    until(time)
    checkPass(s,inputs,'possible',/Possible torpedo/)
  }
  until(154)
  checkPass(s,inputs,'confirmed',/Incoming torpedo/,'evade')
})

for(const withdraw of [false,true])test('Wolf · Evade ends during the hunt '+(withdraw?'after Break off':'without withdrawal'),()=>{
  const {s,b,inputs,until,issue}=wolf()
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
