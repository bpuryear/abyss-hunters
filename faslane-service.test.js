import test from 'node:test'
import {warService,sailingDay} from './captain-flow.js'
import assert from 'node:assert/strict'
import {startCareerPatrol,startWarPatrol} from './captain-patrol.js'
import {saveWar,loadCaptain} from './captain-save.js'
import {availableOrders,warReport} from './war-patrol.js'
import {campaignStamp,patrolRemaining} from './captain-calendar.js'
import {record} from './single-check.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

const career={version:2,name:'Clarke',seed:7}

function patrol(s){
  const inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value=null){
    record(inputs,s,key,value)
    if(key==='select')s.battle.selected=value
    else assert.notEqual(order(s,key,value),false,key)
  }
  function wait(n){
    while(n-- > 0&&!s.result){
      step(s)
      if(!s.result)respond(s)
    }
  }
  function engage(id,shots){
    for(let i=0;i<4&&!s.battle.seen164[id];i++){
      issue('survey','Sonar')
      wait(12)
    }
    assert.ok(s.battle.seen164[id])
    issue('select',id)
    for(let i=0;i<shots;i++){
      issue('prepare','single')
      wait(4)
      issue('fire')
      wait(36)
    }
  }
  return {inputs,issue,wait,engage}
}

function returnToPort(shots,mission='raider'){
  let raw=null
  const storage={getItem:()=>raw,setItem:(_,data)=>raw=data}
  const s=startCareerPatrol(mission,false,career.seed)
  const {inputs,issue,wait,engage}=patrol(s)
  engage('C05',shots)
  if(shots===1){
    wait(54)
    issue('patch')
    respond(s)
  }
  // Match the return order across runs to isolate the cost of service.
  wait(150-s.time)
  issue('guide')
  wait(2000)
  assert.equal(s.result,'win')
  assert.equal(campaignStamp(s),'18 June · 06:15:15 UTC')
  assert.equal(s.battle.convoy.arrivedAt,559)
  assert.ok(saveWar(career,[],s,inputs,null,storage).ok)
  const port=loadCaptain(storage)
  assert.deepEqual(port.reports,[warReport(s)])
  const [report]=port.reports
  assert.deepEqual(report.damaged,shots===1?['C05']:[])
  assert.deepEqual(report.sunk,shots===2?['C05']:[])
  assert.equal(report.service.ammo,6-shots)
  assert.equal(report.service.kits,shots===1?1:0)
  assert.deepEqual(report.incidents,shots===1?[
    {at:106,line:'Depth charges hit Sable'},
    {at:136,line:'Breach sealed in Drive'}
  ]:undefined)
  assert.deepEqual(report.service.repairs,report.damaged)
  assert.equal(report.service.seconds,shots===1?10800:7200)
  assert.equal(report.service.arrived,559)
  assert.deepEqual(availableOrders(report.sunk,report),shots?['wolf','sweep']:['wolf','raider','sweep'])
  return {storage,port}
}

for(const [mission,shots] of [['raider',0],['raider',1],['raider',2],['sweep',2]]){
  test(`Hunt Petrel resumes with the right stores and contacts after ${mission} (shots at Kelda: ${shots})`,()=>{
    const {port,storage}=returnToPort(shots,mission)
    if(shots)assert.throws(()=>startWarPatrol(port,'raider'),/Orders unavailable/)
    const s=startWarPatrol(port,'wolf')
    assert.equal(campaignStamp(s),'19 June · 06:00:00 UTC')
    assert.deepEqual(s.battle.career.service,port.reports[0].service)
    assert.equal(s.battle.ammo,6-shots)
    assert.deepEqual(s.battle.wake.stock,port.reports[0].service.stock)
    assert.equal(s.repairs,2)
    assert.equal(s.contacts.some(v=>v.id==='C05'),shots===0)
    const {inputs,engage}=patrol(s)
    engage('C04',1)
    assert.equal(s.battle.ammo,5-shots)
    assert.ok(saveWar(career,port.journal,s,inputs,port.raw,storage).ok)
    const next=loadCaptain(storage)
    assert.deepEqual(next.reports,port.reports)
    assert.deepEqual(next.replay.state,s)
  })
}

test('a second journal from a damaged return cannot follow a clean return with the same sunk list',()=>{
  const {port,storage}=returnToPort(0)
  const damaged=returnToPort(1).port
  const s=startWarPatrol(damaged,'wolf')
  const {inputs,wait}=patrol(s)
  wait(12)
  assert.equal(saveWar(career,port.journal,s,inputs,port.raw,storage).reason,'invalid')
  assert.equal(storage.getItem(),port.raw)
})

test('yard overrun reduces time at sea, preserving elapsed zero and the dated deadline',()=>{
  // Isolate service arithmetic from the end-of-patrol simulation.
  const s=startCareerPatrol('sweep')
  s.result='win'
  s.time=23*3600
  s.hull=98
  s.battle.own.drive=1
  s.battle.vlsSpent=true
  const first=warReport(s)
  assert.equal(first.service.seconds,8*3600)
  assert.equal(first.service.delay,7*3600)
  const next=startWarPatrol({career,reports:[first]},'wolf')
  assert.equal(next.time,0)
  assert.equal(next.deadline,17*3600)
  assert.equal(campaignStamp(next),'19 June · 13:00:00 UTC')
  assert.ok(!next.battle.vlsSpent)
  assert.equal(next.battle.own.drive,0)
  next.time=next.deadline
  assert.equal(campaignStamp(next),'20 June · 06:00:00 UTC')
  s.hull=45
  assert.throws(()=>startWarPatrol({career,reports:[warReport(s)]},'wolf'))
})

test('an archived 109 mid-hunt save remains byte identical before service',async()=>{
  const {readFile}=await import('node:fs/promises')
  let raw=(await readFile(new URL('./docs/evidence/incoming-watch/evade-after.json',import.meta.url),'utf8')).trim()
  const storage={getItem:()=>raw,setItem:(_,v)=>raw=v}
  const slot=loadCaptain(storage)
  assert.equal(slot.replay.state.battle.incoming.phase,'miss')
  const prior=raw
  assert.ok(saveWar(slot.career,[],slot.replay.state,slot.replay.inputs,raw,storage).ok)
  assert.equal(raw,prior)
})

test('Faslane separates a scheduled wait from a delayed sailing across midnight',()=>{
  assert.equal(warService(undefined),'')
  assert.equal(sailingDay(undefined),19)
  const s=startCareerPatrol('raider')
  s.result='win'
  s.contacts.find(v=>v.id==='C05').loss=1
  s.time=22*3600
  const onTime=warReport(s).service
  assert.match(warService(onTime),/Scheduled sailing · 19 Jun 06:00:00 UTC/)
  assert.doesNotMatch(warService(onTime),/delayed sailing|Wait for scheduled sailing/)
  const early={...onTime,returnAt:onTime.returnAt-1}
  assert.match(warService(early),/Wait for scheduled sailing.*\s+.*24 h at sea/)
  for(const service of [early,onTime]){
    const report=warService(service,false,true)
    assert.match(report,/Optional free patrol · Sail 19 Jun 06:00:00 UTC · 24 h at sea/)
    assert.doesNotMatch(report,/Wait for scheduled sailing|Sail immediately/)
    assert.ok(report.includes(service===early?'Ready 19 Jun 05:59:59 UTC':'Ready 19 Jun 06:00:00 UTC'))
  }
  s.hull=64 // 18 h of hull work plus inspection
  for(const offset of [-1,0,1]){
    s.time=22*3600+offset
    const first=warReport(s),service=first.service
    const next=startWarPatrol({career,reports:[first]},'wolf')
    const day=offset<0?19:20
    assert.equal(sailingDay(service),day)
    assert.ok(campaignStamp(next).startsWith(day+' June'))
    assert.equal(next.deadline,6*3600-offset)
    assert.match(warService(service),/Sail immediately/)
    const optional=warService(service,false,true)
    const stamp=['19 Jun 23:59:59','20 Jun 00:00:00','20 Jun 00:00:01'][offset+1]
    assert.ok(optional.includes('Ready '+stamp+' UTC'))
    assert.ok(optional.includes('Optional free patrol · Sail '+stamp+' UTC · '+['6 h 1 s','6 h','5 h 59 min 59 s'][offset+1]+' at sea'))
    assert.doesNotMatch(optional,/Wait for scheduled sailing|Sail immediately/)
    assert.doesNotMatch(warService(service),/Scheduled sailing/)
    for(const departure of [true,false]){
      const view=warService(service,departure)
      assert.match(view,departure?/Kelda under repair · Unavailable on this patrol/:/Kelda under repair · Unavailable next patrol/)
      assert.match(view,departure?/Sailing delayed /:/Service delayed sailing by/)
      if(offset===0)assert.match(view,departure?/Sailing delayed 18 h/:/18 h · 6 h at sea/)
    }
  }
})

test('fractional service keeps the UTC sailing and the last playable tick consistent',()=>{
  const s=startCareerPatrol('raider')
  s.result='win'
  s.time=2835
  s.hull=60.01922629504495
  s.repairs=1
  s.battle.own.drive=1
  const first=warReport(s),saved=structuredClone(first)
  assert.ok(first.service.delay>10000&&first.service.delay<10001)
  const next=startWarPatrol({career,reports:[first]},'wolf')
  assert.equal(campaignStamp(next),'19 June · 08:46:40 UTC')
  assert.match(warService(first.service),/25 h 59 min 25 s/)
  assert.match(warService(first.service),/2 h 46 min 40 s · 21 h 13 min 20 s at sea/)
  assert.match(warService(first.service,true),/Sailing delayed 2 h 46 min 40 s/)
  assert.equal(patrolRemaining(next),'Return deadline · 21 h 13 min 20 s remaining')
  next.time=Math.floor(next.deadline)
  assert.equal(patrolRemaining(next),'Return deadline · 1 s remaining')
  next.time++
  assert.equal(patrolRemaining(next),'Return deadline · 0 min remaining')
  assert.equal(campaignStamp(next),'20 June · 06:00:00 UTC')
  assert.deepEqual(first,saved)
})

test('the convoy log needs a recorded arrival, even when service runs past midnight',()=>{
  const boat=startCareerPatrol('raider')
  boat.result='win'
  boat.time=22*3600
  const {service}=warReport(boat)
  for(const arrived of [null,undefined]){
    assert.doesNotMatch(warService({...service,arrived}),/Fjord|Convoy log/)
  }
  const report=warService({...service,arrived:559})
  assert.equal(report.split('Fjord').length,2)
  assert.match(report,/Convoy log · 18 Jun 06:09:19 UTC/)
})

test('Sable carries Heavy through service independently of Fleet orders',()=>{
  const s=startCareerPatrol('sweep')
  s.result='win'
  const yard=warReport(s).service
  assert.match(warService(yard),/6 torpedoes retained.*Weapons → Heavy · Firing uses your last upgrade \+ 1 torpedo.*Inspection/s)
  assert.match(warService({...yard,ammo:0}),/Heavy unused · Needs 1 torpedo/)
  assert.match(warService({...yard,heavy:true,ammo:0}),/Heavy upgrade spent/)
  assert.doesNotMatch(warService(yard,true),/Heavy/)
  assert.doesNotMatch(warService(yard,false,true),/Heavy/)
})
