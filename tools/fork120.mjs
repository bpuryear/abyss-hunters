// node tools/fork120.mjs > docs/evidence/core120/fork.json
import assert from 'node:assert/strict'
import {fixture120} from './fixture120.mjs'
import {startEncounter} from '../planner.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'
import {encodeBattle,decodeBattle} from '../single-check.js'

const {raw,state}=fixture120()
const inputs=decodeBattle(raw).inputs
const base=startEncounter(60,false,0,true,'ocean112','auto')
function advance(s){
  step(s)
  respond(s)
}
function snapshot(s){
  const gap=Math.hypot(s.x-s.goal.x,s.y-s.goal.y)-s.goal.radius
  return {time:s.time,speed:s.speed,ordered:s.targetSpeed,guide:s.battle.guided,
    gap:+gap.toFixed(3),hold:s.battle.plan.seconds,hull:s.hull,kits:s.repairs}
}
function fork(raw,plan){
  const {state:s,inputs}=decodeBattle(raw)
  const start=s.time
  const issue=(key,value=null)=>{
    inputs.push([s.time,key,value])
    order(s,key,value)
  }
  if(plan==='stop')issue('speed',0)
  if(plan.startsWith('repair')){
    issue('repair')
    assert.equal(s.repairing,60)
  }
  let firstCredit=null,reset=null,maxCredit=0,after60
  while(!s.result){
    const prior=s.battle.plan.seconds
    advance(s)
    const credit=s.battle.plan.seconds
    if(credit)firstCredit??=s.time
    if(!credit&&prior)reset??=s.time
    maxCredit=Math.max(maxCredit,credit)
    if(s.time===start+60){
      after60=snapshot(s)
      if(plan==='repairRestart')issue('speed',16)
      assert.deepEqual(decodeBattle(encodeBattle(s,inputs)).state,s)
    }
  }
  return {after60,maxCredit,firstCredit,reset,end:snapshot(s),result:s.result}
}
const rows=[]
for(;;){
  for(const [t,key,value] of inputs.slice(1))if(t===base.time)order(base,key,value)
  if([943,944,997].includes(base.time)){
    const raw=encodeBattle(base,inputs.filter(([t])=>t<=base.time))
    const row={before:snapshot(base),raw}
    for(const plan of ['keep','stop','repair','repairRestart'])row[plan]=fork(raw,plan)
    assert.equal(row.keep.result,'win')
    assert.equal(row.stop.result,row.repair.result)
    assert.equal(row.repair.result,base.time===943?'loss':'win')
    assert.notEqual(row.repairRestart.result,row.repair.result)
    rows.push(row)
  }
  if(base.time===state.time)break
  advance(base)
}
assert.deepEqual(base,state)
assert.equal(rows[2].repair.after60.hold,65)
console.log(JSON.stringify({
 method:'Sealed watch #60. Recreate fixture120 via its input journal. Verify saves before each fork and after the 60-second interval, including any restart order. Keep gives no orders. Stop requests 0 kn. Repair spends a kit. RepairRestart also requests 16 kn at completion. No other intervention.',
 key:'Seconds from departure. Gap is metres outside the North circle, negative inside. After60 precedes any restart order. Hold is actual credit. FirstCredit is the first credited tick observed after the fork, including when credit already existed at start. Reset marks loss of all progress.',
 limitation:'One fixed storm exposure and route. The two consecutive approach samples were selected around a known braking boundary. A speed order alone reproduces the same win/loss split. This experiment cannot show a survival advantage for repair or generalize to other departures.',
 rows
},null,2))
