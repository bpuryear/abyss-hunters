import test from 'node:test'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {startEncounter} from './planner.js'
import {step} from './sim.js'

// Each pair shares one departure, including civilian positions, current,
// pilot schedule and player orders. The alternate priority is a simulation
// control, never a selectable order or a journal for players.
const cases=[
  {seed:5,incident:'berth',decision:120,sample:170,arrivals:[574,664]},
  {seed:61,incident:'engine',decision:215,sample:310,arrivals:[578,695]},
  {seed:28,incident:'berth',decision:null,sample:170,arrivals:[779,779]}
]

const holds=({battle:{traffic:t}})=>[t.main.hold,t.alternate.hold]
const round=n=>+n.toFixed(2)
function motion(s){
  const [lead,liner]=s.battle.convoy.members
  return {time:s.time,job:lead.job,speedKn:round(lead.speed),groundKn:round(lead.groundSpeed),
    northM:round(lead.y),eastM:round(lead.x),bergenJob:liner.job,
    toBergenM:round(Math.hypot(lead.x-liner.x,lead.y-liner.y))}
}

function pair(region,{seed,incident,decision,sample,arrivals}){
  const key='ocean199-'+region
  const initial=startEncounter(seed,false,0,true,key,'manual')
  const {convoy}=initial.battle
  assert.equal(convoy.berthHold,incident==='berth')
  assert.equal(convoy.service>0,incident==='engine')
  const trials=['schedule','company'].map((priority,index)=>{
    const s=structuredClone(initial)
    const group=s.battle.convoy
    group.priority=priority
    const samples=[]
    for(let t=1;t<=800;t++){
      step(s)
      assert.equal(s.time,t)
      if(t===sample||t===800||decision&&(t===decision-1||t===decision))samples.push(motion(s))
    }
    assert.equal(group.splitAt??null,index===0?decision:null)
    assert.equal(group.waitAt??null,index===1?decision:null)
    assert.equal(group.arrivedAt,arrivals[index])
    const transfer=s.battle.transfer?.time??null
    const change=index===0&&decision!==null
    assert.equal(transfer,change?group.arrivedAt:null)
    assert.deepEqual(holds(s),change?holds(initial).reverse():holds(initial))
    assert.equal(s.goal.hold,holds(s)[0])
    return {priority,samples,arrival:group.arrivedAt,transfer,eastWestSeconds:holds(s)}
  })
  const [schedule,company]=trials
  if(decision){
    assert.deepEqual(schedule.samples[0],company.samples[0])
    const fast=schedule.samples[2],slow=company.samples[2]
    assert.equal(fast.job,'Independent')
    assert.equal(slow.job,'Waiting')
    assert.ok(fast.groundKn>slow.groundKn&&fast.northM>slow.northM)
    assert.ok(schedule.arrival<=convoy.pilotAt&&company.arrival>convoy.pilotAt)
  }else{
    assert.deepEqual(schedule.samples,company.samples)
  }
  return {key,seed,incident,naturalPriority:convoy.priority,pilotDue:convoy.pilotAt,
    decision,initialEastWestSeconds:holds(initial),trials}
}

test('Fjord can trade a timely pilot arrival for staying with Bergen under identical conditions',()=>{
  const runs=[1,2].flatMap(region=>cases.map(c=>pair(region,c)))
  if(process.env.WRITE_JOURNEYS==='1')writeFileSync(new URL('./docs/evidence/core199/journeys.json',import.meta.url),JSON.stringify(runs,null,2)+'\n')
})
