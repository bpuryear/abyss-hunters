import test from 'node:test'
import {advanceFlight,assignFlight} from './flight-watch.js'
import {watchEntries} from './watch-history.js'
import {addReport} from './watch-stamps.js'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {record,encodeBattle,decodeBattle} from './single-check.js'
import {watchView} from './watch-view.js'
import {flightCall} from './flight-watch.js'
import {available} from './breakwater.js'
import {warReport} from './war-patrol.js'

const overhead=[136,'Helicopter overhead · Intent unknown.']
const routine=[144,'Fleet · Routine helicopter passage.']
const hunt=[144,'Fleet · Helicopter hunting submarines.']
const recall=[144,'Helicopter departed · Fleet reports recall to another group.']
const departed=[181,'Helicopter departed.']

function flightLog(s){
  return s.log.map((line,i)=>[s.logTimes[i],line]).filter(([,line])=>/helicopter/i.test(line)).reverse()
}

function patrol(seed=7,legacy=false){
  const s=startCareerPatrol('raider',false,seed)
  const b=s.battle,inputs=[[0,'ocean207-2',0,'manual']]
  if(legacy){delete b.passage.escortDuty;delete b.passage.petrel}
  if(legacy){delete b.flight;delete b.incoming}
  function until(time){
    while(s.time<time&&!s.result){
      step(s)
      if(!s.result)respond(s)
    }
    assert.equal(s.time,time)
  }
  function issue(key,value=null){
    if(key==='select')b.selected=value
    else if(key==='guide'||key==='speed')order(s,key,value)
    else assert.equal(order(s,key,value),true,key)
    record(inputs,s,key,value)
  }
  function reload(){
    const raw=encodeBattle(s,inputs)
    assert.equal(JSON.parse(raw)[0],legacy?107:seed===7?117:116)
    const replay=decodeBattle(raw,'raider')
    assert.deepEqual(replay.state,s)
    assert.deepEqual(replay.inputs,inputs)
    return replay
  }
  function attack(){
    issue('survey','Sonar')
    until(12)
    issue('select','C05')
    issue('prepare','single')
    until(16)
    issue('fire')
    until(106)
    assert.equal(b.response.outcome,'hit')
  }
  return {s,b,inputs,issue,until,reload,attack}
}

for(const seed of [7,8,10]){
  test('Unobserved passage '+seed+' discloses intent only on the fleet report',()=>{
    const {s,b,until,reload}=patrol(seed)
    const recalled=seed===10
    const reports=[overhead,recalled?recall:routine]
    until(135)
    assert.equal(b.flight.phase,'scheduled')
    assert.ok(!('flight' in watchView(s).battle))
    assert.deepEqual(flightLog(s),[])
    reload()
    for(const time of [136,143,144,180,181]){
      until(time)
      const phase=time<144?'overhead':recalled||time===181?'departed':'routine'
      assert.equal(b.flight.phase,phase)
      const view=watchView(s)
      assert.equal(view.battle.flight.phase,phase)
      assert.notEqual(flightCall(s)?.[2],true)
      assert.ok(Object.keys(view.battle.flight).every(key=>['phase','withdrawn'].includes(key)))
      assert.ok(!view.contacts.some(v=>['C05','C06'].includes(v.id)))
      assert.equal(order(s,'breakOff'),false)
      assert.deepEqual(flightLog(s),time<144?[overhead]:time===181&&!recalled?[...reports,departed]:reports)
      reload()
    }
  })
}

test('Same flight clock under manual helm and repeated Watch inspection',()=>{
  const quiet=patrol(),observed=patrol()
  observed.issue('speed',0)
  observed.issue('survey','Sonar')
  for(let t=1;t<=181;t++){
    quiet.until(t)
    observed.until(t)
    if(t===12)observed.issue('select','C05')
    watchView(observed.s)
    assert.deepEqual(observed.b.flight,quiet.b.flight)
  }
  assert.deepEqual(flightLog(observed.s),flightLog(quiet.s))
  observed.reload()
})

for(const [mode,cue] of [['manual','You steer home.'],['direct','Auto to East exit.'],['waypoint','Auto keeps W1.'],['brake','Auto brakes at W1.']]){
  test('Break off preserves the displayed '+mode+' helm through reload',()=>{
    const {s,b,issue,until,reload,attack}=patrol()
    attack()
    until(173)
    if(mode!=='manual')issue('waypoint',mode==='direct'?null:mode==='brake'?[1400,-500,'stop']:[1400,-500])
    const helm=()=>[s.goal.name,s.targetHeading,s.targetSpeed,s.targetDepth,b.guided,b.waypoint]
    const before=structuredClone(helm())
    assert.ok(flightCall(s)[1].includes(cue))
    issue('breakOff')
    assert.deepEqual(helm(),before)
    const restored=reload().state
    assert.ok(flightCall(restored)[1].includes(mode==='manual'?'Steer to East exit.':cue))
  })
}

test('Hunt withdrawal at 144 preserves pending Sonar and patch through return',()=>{
  const {s,b,inputs,issue,until,reload,attack}=patrol()
  attack()
  const kits=s.repairs
  until(120)
  issue('patch')
  until(133)
  issue('survey','Sonar')
  until(143)
  assert.equal(order(s,'breakOff'),false)
  assert.throws(()=>encodeBattle(s,[...inputs,[143,'breakOff',null]]))
  assert.deepEqual(flightLog(s),[overhead])
  reload()
  until(144)
  assert.equal(b.flight.phase,'hunt')
  assert.deepEqual(flightLog(s),[overhead,hunt])
  assert.equal(flightCall(s)[2],true)
  issue('prepare','single')
  const helm=()=>[s.targetHeading,s.targetSpeed,s.targetDepth,b.guided]
  const before=helm()
  issue('breakOff')
  assert.deepEqual(helm(),before)
  assert.match(flightCall(s)[1],/still hunting/i)
  assert.ok(flightCall(s)[1].includes(b.guided?'Helm unchanged':'Steer to '+s.goal.name))
  assert.equal(watchView(s).battle.flight.withdrawn,144)
  assert.equal(b.flight.withdrawn,144)
  assert.equal(b.response.outcome,'hit')
  assert.equal(b.prepared,undefined)
  assert.equal(order(s,'breakOff'),false)
  assert.throws(()=>encodeBattle(s,[...inputs,[144,'breakOff',null]]))
  assert.equal(b.patch.remaining,6)
  assert.equal(b.observation.until,145)
  const resumed=reload().state
  until(145)
  assert.equal(b.reports166[0].id,'C06')
  assert.equal(b.reports166[0].time,145)
  until(150)
  assert.equal(b.patch.finished,150)
  assert.equal(b.own.drive,0)
  assert.equal(s.repairs,kits-1)
  until(181)
  while(resumed.time<181){step(resumed);respond(resumed)}
  assert.deepEqual(resumed,s)
  assert.equal(b.flight.phase,'departed')
  assert.equal(b.flight.withdrawn,144)
  const kelda=s.contacts.find(v=>v.id==='C05')
  assert.equal(b.seen164.C05,true)
  for(const kind of ['single','heavy','vls']){
    assert.equal(available(s,kelda,kind),false)
    assert.equal(order(s,'prepare',kind),false)
  }
  assert.equal(order(s,'fire'),false)
  assert.equal(b.ammo,5)
  reload()
  issue('guide')
  while(!s.result&&s.time<2200)step(s)
  assert.equal(s.result,'win')
  assert.deepEqual(b.flight.history.map(({time,line})=>[time,line]),[overhead,hunt,departed])
  assert.deepEqual(warReport(s).damaged,['C05'])
  assert.equal(b.flight.withdrawn,144)
  reload()
})

for(const time of [180,181]){
  test('Continue the attack until '+time+' checks the final withdrawal boundary',()=>{
    const {s,b,until,issue,attack,reload}=patrol()
    attack()
    until(144)
    issue('prepare','single')
    until(time)
    if(time===180){
      issue('breakOff')
      assert.equal(b.flight.withdrawn,time)
      assert.equal(order(s,'fire'),false)
    }else{
      assert.equal(order(s,'breakOff'),false)
      assert.deepEqual(flightLog(s),[overhead,hunt,departed])
      issue('fire')
      assert.equal(b.pending,217)
    }
    reload()
  })
}

test('A 107 hit replay never gains a flight or a second withdrawal',()=>{
  const {s,b,attack,until,reload}=patrol(7,true)
  attack()
  until(144)
  assert.equal(order(s,'breakOff'),false)
  assert.equal(reload().state.battle.flight,undefined)
  until(181)
  assert.equal(b.flight,undefined)
  assert.deepEqual(flightLog(s),[])
  reload()
})

test('Withdrawal leaves a launched weapon in flight without ending the hunt',()=>{
  const {s,b,attack,issue,until,reload}=patrol()
  attack()
  until(144)
  issue('prepare','single')
  until(148)
  issue('fire')
  assert.match(flightCall(s)[1],/launched weapons continue/i)
  issue('breakOff')
  assert.equal(b.pending,184)
  assert.equal(b.flight.phase,'hunt')
  reload()
  until(184)
  assert.deepEqual(warReport(s).sunk,['C05'])
  assert.equal(b.ammo,4)
  reload()
})

test('No helicopter assignment on a civilian departure or without the group',()=>{
  const civilian=startCareerPatrol('free')
  const second=startCareerPatrol('sweep',true,7,false,false,false,true,['C05'])
  for(const s of [civilian,second]){
    assert.ok(!s.battle.flight)
    while(s.time<181&&!s.result)step(s)
    assert.equal(s.time,181)
    assert.deepEqual(flightLog(s),[])
  }
})

test('Flight without Sable or a view keeps the same ordinary and recalled assignments',()=>{
  for(const seed of [7,8,10]){
    const {b,until}=patrol(seed)
    const alone=assignFlight(b.passage,seed)
    for(let time=1;time<=200;time++){
      const line=advanceFlight(alone,time)
      if(line)alone.history.push({time,line})
      until(time)
      assert.deepEqual(b.flight,alone)
    }
  }
})

test('Full Watch keeps both 02:16 notices in order when the rolling log fills',()=>{
  const {s,b,attack,issue,until,reload}=patrol()
  attack()
  issue('patch')
  until(130)
  issue('survey','Sonar')
  until(181)
  reload()
  const review=()=>watchEntries(s,s.time,[])
  const {lines,times}=review()
  const index=lines.indexOf(overhead[1])
  assert.equal(times[index],136)
  assert.equal(times[index+1],136)
  assert.equal(lines[index+1],b.patch.notice)
  const events=lines.filter(line=>/Helicopter|Emergency crew clear|Sonar · /i.test(line))
  assert.ok(events.includes(hunt[1])&&events.includes(departed[1]))
  for(let i=0;i<40;i++)addReport(s,'More traffic')
  assert.deepEqual(review().lines.filter(line=>/Helicopter|Emergency crew clear|Sonar · /i.test(line)),events)
  assert.ok(!watchEntries(s,143,[]).lines.includes(hunt[1]))
})

for(const kind of ['single','heavy','vls'])test('Hunt distinguishes preparing and loaded '+kind+' before withdrawal',()=>{
  const {s,b,attack,issue,until,reload}=patrol()
  attack()
  until(144)
  issue('prepare',kind)
  const stock=()=>[b.ammo,b.vlsSpent,b.career.heavySpent]
  const before=stock()
  until(b.prepared.readyAt-1)
  assert.match(flightCall(s)[1],/Cancels preparation. Round kept/)
  until(b.prepared.readyAt)
  assert.match(flightCall(s)[1],/Cancels loaded order. Round kept/)
  issue('breakOff')
  assert.deepEqual(stock(),before)
  assert.equal(b.prepared,undefined)
  assert.ok(!order(s,'fire'))
  assert.doesNotMatch(flightCall(reload().state)[1],/Cancels/)
})
