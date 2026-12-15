import test from 'node:test'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {moveConvoy} from './convoy.js'
import {scheduledTraffic} from './bluewater.js'
import {encodeBattle,decodeBattle} from './single-check.js'

// Use a legacy departure to keep the same weather, currents, pilot and transit
// timetable without imposing a closure. Neither seed has an engine incident.
function trip(seed,region,closed){
  const key=(closed?'ocean197-':'ocean172-')+region
  const start=()=>startEncounter(seed,false,0,true,key,'manual')
  const moving=start(),idle=start()
  order(idle,'speed',0)
  const {traffic,convoy}=moving.battle
  assert.equal(convoy.service,0)
  assert.equal(Boolean(convoy.berthHold),closed)
  const absent=structuredClone(convoy)
  const schedule=structuredClone(traffic)
  const sample=[]
  const journal=[[0,key,0,'manual']]
  let restored,raw
  const x=moving.x,y=moving.y
  const westChanges=[],gate=schedule.alternate
  let inside=false
  // Only the detached trip continues past 800 s. A patrol can end sooner
  // than the full 1320 s needed to see West exit clear.
  function advanceTraffic(t){
    moveConvoy(absent,t,scheduledTraffic(schedule,t))
    const now=absent.members.some(v=>Math.hypot(v.x-gate.x,v.y-gate.y)<=gate.radius)
    if(now!==inside)westChanges.push(t)
    inside=now
  }
  for(let t=1;t<=800;t++){
    advanceTraffic(t)
    step(idle)
    step(moving)
    if(restored)step(restored)
    if(t===90){
      raw=encodeBattle(moving,journal)
      restored=decodeBattle(raw).state
      assert.equal(JSON.parse(raw)[0],(closed?39:35)+region)
    }
    for(const s of [idle,moving,restored]){
      if(!s)continue
      assert.equal(s.time,t)
      for(const [i,v] of s.battle.convoy.members.entries()){
        const other=absent.members[i]
        assert.equal(v.x,other.x)
        assert.equal(v.y,other.y)
        assert.equal(v.job,other.job)
      }
      assert.equal(s.battle.convoy.splitAt,absent.splitAt)
      assert.equal(s.battle.convoy.arrivedAt,absent.arrivedAt)
    }
    const bergen=absent.members[1]
    if(t===60||t===180)assert.equal(bergen.job==='Port hold',closed)
    if(t===180&&closed)assert.equal(bergen.speed,0)
    if(t===181)assert.ok(bergen.speed>0&&bergen.job!=='Port hold')
    if([59,60,90,180,181,300,800].includes(t))sample.push({
      t,job:bergen.job,speedKn:+bergen.speed.toFixed(2),northM:+bergen.y.toFixed(1)
    })
  }
  assert.deepEqual(restored,moving)
  assert.deepEqual(idle.battle.convoy,moving.battle.convoy)
  const holds=s=>[s.battle.traffic.main.hold,s.battle.traffic.alternate.hold]
  assert.deepEqual(holds(idle),holds(moving))
  const travel=s=>Math.round(Math.hypot(s.x-x,s.y-y))
  assert.ok(travel(moving)>travel(idle)+1000)
  const {pilotAt,splitAt,arrivedAt}=absent
  for(let t=801;t<=moving.deadline;t++)advanceTraffic(t)
  return {seed,key,raw,comparisonThrough:800,driftingM:travel(idle),movingM:travel(moving),
    pilotDue:pilotAt,split:splitAt??null,arrival:arrivedAt,
    transfer:moving.battle.transfer?.time??null,eastWestSeconds:holds(moving),sample,
    detachedThrough:moving.deadline,westEntryAndClear:westChanges}
}

test('regional port delay, recovery and pilot decisions persist with or without Sable',()=>{
  const runs=[]
  for(const region of [1,2])for(const seed of [7,28]){
    const normal=trip(seed,region,false),delay=trip(seed,region,true)
    assert.deepEqual(normal.sample[0],delay.sample[0])
    assert.deepEqual([normal.transfer,normal.split],[null,null])
    assert.deepEqual(normal.eastWestSeconds,[210,12])
    if(seed===7){
      assert.deepEqual([delay.split,normal.arrival,delay.arrival,delay.transfer],[119,559,559,559])
      assert.deepEqual(delay.eastWestSeconds,[12,210])
    }else{
      assert.deepEqual([delay.split,normal.arrival,delay.arrival,delay.transfer],[null,755,779,null])
      assert.deepEqual(delay.eastWestSeconds,normal.eastWestSeconds)
    }
    runs.push(normal,delay)
  }
  if(process.env.WRITE_TRIPS==='1')writeFileSync(new URL('./docs/evidence/core197/trips.json',import.meta.url),JSON.stringify(runs,null,2)+'\n')
})
