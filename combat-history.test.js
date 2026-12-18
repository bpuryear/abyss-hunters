import {escortDutyNote,assignPassage,assignRelief} from './escort-passage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {order,step} from './sim.js'
import {assignWatch,respond} from './combat-watch.js'
import {reviewFrame,closingPatch} from './review.js'
import {record,encodeBattle,decodeBattle} from './single-check.js'
import {watchEntries,reportOrder} from './watch-history.js'
import {recordedOutcome} from './contact-status.js'
import {combatReport,addReport} from './watch-stamps.js'

function sortie(){
  const s=startCareerPatrol('raider',false,7)
  const inputs=[[0,'ocean207-2',0,'manual']],review=[reviewFrame(s)]
  function until(time){
    while(s.time<time&&!s.result){
      const expiry=closingPatch(s)
      step(s)
      if(!s.result)respond(s)
      review.push(reviewFrame(s,expiry))
    }
    assert.equal(s.time,time)
  }
  function issue(key,value=null){
    if(key==='select')s.battle.selected=value
    else if(key==='watch')assert.ok(assignWatch(s,value))
    else assert.ok(order(s,key,value),key+' at '+s.time)
    record(inputs,s,key,value)
  }
  function reconsiderAndFire(time){
    until(time)
    issue('prepare','single')
    until(time+4)
    issue('prepare','cancel')
    issue('prepare','single')
    until(time+8)
    issue('fire')
  }
  issue('watch','patch')
  issue('survey','Sonar')
  until(12)
  issue('select','C05')
  issue('prepare','single')
  until(16)
  issue('fire')
  until(106)
  // The crossing starts alongside the counterstrike and automatic patch.
  const incident=s.log.filter((_,i)=>s.logTimes[i]===106)
  assert.equal(incident.length,5)
  assert.equal(incident.filter(line=>line.includes('inbound · West exit')).length,1)
  reconsiderAndFire(136)
  for(const time of [144,156,168]){
    until(time)
    issue('survey','Sonar')
  }
  until(184)
  issue('select','C04')
  reconsiderAndFire(184)
  reconsiderAndFire(230)
  until(620)
  const replay=decodeBattle(encodeBattle(s,inputs),'raider')
  assert.deepEqual(replay.inputs,inputs)
  assert.deepEqual(replay.state,s)
  return {s,review,replay,incident}
}

test('full Watch keeps dated combat and crew reports after the 32-line log rolls over and on Continue',()=>{
  const {s,review,replay,incident}=sortie()
  assert.equal(s.log.length,32)
  assert.equal(s.logTimes.length,32)
  assert.ok(s.logTimes.at(-1)>106)
  assert.ok(!watchEntries(s,s.time).times.includes(106))
  const full=watchEntries(s,s.time,review)
  assert.deepEqual(watchEntries(replay.state,s.time,replay.review),full)
  const {lines,times}=full
  assert.deepEqual(times,[...times].sort((a,b)=>b-a))
  const at=t=>lines.filter((_,i)=>times[i]===t)
  assert.deepEqual(at(106),incident)
  assert.ok(at(16).includes('Single torpedo launched · Kelda.'))
  assert.ok(at(52).includes('Kelda · Damaged.'))
  assert.ok(at(52).includes('Escort responding · Depth charges expected. Break off or continue the attack.'))
  assert.deepEqual(at(88),['Splash · Depth charges in the water.'])
  assert.deepEqual(at(180),['Kelda · Confirmed sunk. Withdraw via East exit.','Sonar · Petrel reported'])
  assert.equal(new Set(lines.map((line,i)=>times[i]+' '+line)).size,lines.length)
  const earlier=watchEntries(replay.state,179,replay.review)
  assert.ok(earlier.times.every(t=>t<=179))
  assert.ok(earlier.lines.includes('Kelda · Damaged.'))
  assert.ok(!earlier.lines.some(line=>line.includes('Confirmed sunk')))
})

test('contact history dates damage after rollover and waits for the actual sinking',()=>{
  const {s,replay}=sortie()
  for(const state of [s,replay.state]){
    assert.equal(recordedOutcome(state,'C05',51),'')
    for(const time of [52,179])assert.equal(recordedOutcome(state,'C05',time),'Damaged · 00:52')
    assert.equal(recordedOutcome(state,'C05',180),'Confirmed sunk · 03:00')
  }
})

test('a partial live tick keeps both identical announcements in their original positions',()=>{
  const s={time:10,single:true,log:[],logTimes:[],battle:{career:{war:true,engagements:[]}}}
  for(const line of ['First','Same','Middle','Same'])combatReport(s,line)
  s.time++
  for(let i=0;i<30;i++)addReport(s,'Traffic '+i)
  const prior=structuredClone(s)
  const {lines,times}=watchEntries(s,10,[])
  assert.deepEqual(lines,['Same','Middle','Same','First'])
  assert.deepEqual(reportOrder(times,s.battle.combatReports),[4,3,2,1].map(position=>({position,size:4})))
  assert.deepEqual(watchEntries(s,11).lines,s.log)
  assert.deepEqual(s,prior)
})

test('Watch leaves ties without a complete combat record unnumbered',()=>{
  const history=[{time:0},{time:0},{time:3},{time:3},{time:4},{time:5},{time:5}]
  const times=[5,4,3,3,3,2,2,0,0]
  assert.deepEqual(reportOrder(times),[])
  const sequence=reportOrder(times,history)
  assert.deepEqual(Object.keys(sequence),['7','8'])
  assert.deepEqual(sequence.slice(7),[{position:2,size:2},{position:1,size:2}])
})

test('an escort vacancy uses only public reports at delivery, even after both logs roll over',()=>{
  const joint='Kelda and Tern · At anchor.'
  const release='Tern at anchor · Petrel continues alone.'
  function receive(line,{petrel=false,sunk=[],repairs=[],second=true}={}){
    const s=startCareerPatrol('wolf')
    s.time=496
    Object.assign(s.battle.career,{second,sunk,service:{repairs}})
    s.battle.seen164={C04:petrel,C05:line===joint,C06:true}
    combatReport(s,line,escortDutyNote(s.battle,line===joint?'arrival':'release'))
    const publicLine=()=>watchEntries(s,s.time,[]).lines.find(l=>l.startsWith(line))
    assert.equal(watchEntries(s,s.time).lines[0],line)
    const original=publicLine()
    assert.ok(!watchEntries(s,s.time-1,[]).lines.includes(original))
    s.battle.seen164.C04=!petrel
    for(let i=0;i<70;i++){
      s.time++
      addReport(s,'Order '+i)
    }
    s.battle.reports166=[]
    assert.ok(!s.log.includes(line))
    assert.equal(publicLine(),original)
    return original
  }
  assert.equal(receive(joint),joint)
  assert.equal(receive(joint,{petrel:true,second:false}),joint)
  assert.match(receive(joint,{petrel:true}),/No escort was available for Petrel/)
  assert.equal(receive('Tern · At anchor.',{sunk:['C05']}),'Tern · At anchor.')
  assert.equal(receive(release,{petrel:true}),release)
  assert.match(receive(release,{petrel:true,sunk:['C05']}),/Kelda sunk .*temporary duty with Petrel.*vacant/)
  assert.match(receive(release,{petrel:true,repairs:['C05']}),/Kelda under repair .*temporary duty with Petrel.*vacant/)
})

test('neither group invents an escort when Tern is missing',()=>{
  const roster=[{id:'C04'},{id:'C05'}]
  assert.equal(assignPassage(roster,7,true),null)
  assert.equal(assignRelief(roster,8),null)
  assert.deepEqual(roster,[{id:'C04'},{id:'C05'}])
})
