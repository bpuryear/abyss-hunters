// node tools/control119.mjs > docs/evidence/core119/control.json
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {isWatch} from '../ocean-choice.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {blocked} from '../traffic.js'
import {escortAt} from '../crossing.js'
import {seconds,supportState} from '../support.js'

const previous=JSON.parse(readFileSync(new URL('../docs/evidence/core118/jobs.json',import.meta.url)))
const plans={restoreOrder:[1,0],idle:[],quartersWorkshop:[1,0],quartersWorkshopReserve:[1,0],stores:[2]}
function run(s,jobs,plan){
  const limit=plan==='quartersWorkshopReserve'?2:Infinity
  const orders=[]
  let maxCredit=0,credited=null,prior,afterThirdExit=null
  const b=s.battle
  assert.ok(!b.duty&&s.single)
  let spent=0,consecutive=0,occupied=null
  const starts=[],repairs=[]
  while(!s.result){
    const working=s.repairing
    step(s)
    respond(s)
    const g=s.goal
    const inside=Math.hypot(s.x-g.x,s.y-g.y)<=g.radius
    consecutive=inside&&!blocked(s)&&!escortAt(s,b.traffic.diverted?'alternate':'main')?consecutive+1:0
    if(consecutive>=g.hold)occupied??=s.time
    if(spent===3&&!inside)afterThirdExit??=s.time
    maxCredit=Math.max(maxCredit,b.plan.seconds)
    if(b.plan.seconds>=g.hold)credited??=s.time
    if(s.result)break
    if(working&&!s.repairing&&!(plan==='skipThirdRestart'&&spent===3)){
      const requested=plan==='restoreOrder'?prior:16
      const before=s.targetSpeed
      order(s,'speed',requested)
      assert.equal(s.targetSpeed,requested)
      orders.push({at:s.time,prior,before,requested,changed:before!==s.targetSpeed})
    }
    if(spent<limit&&b.lastOwn===s.time&&s.repairs&&s.time+60<s.deadline){
      prior=s.targetSpeed
      const before=s.repairs
      order(s,'repair')
      if(before>s.repairs)repairs.push(s.time)
      spent+=before-s.repairs
    }
    const next=jobs[starts.length]
    if(next!=null&&b.support.active===-1&&supportState(s,next).available){
      assert.ok(order(s,'support',next))
      starts.push(s.time)
    }
  }
  const complete=jobs.filter(i=>b.support.progress[i]===seconds[i]).length
  assert.equal(s.repairs,2+Number(b.support.progress[0]===seconds[0])-spent)
  return {maxCredit,credited,orders,afterThirdExit,starts,complete,spent,firstRepair:repairs[0]??null,lastRepair:repairs.at(-1)??null,occupied,alive:s.hull>0,end:s.time,water:b.own.water,result:s.result}
}
const runs=[]
for(let seed=1;seed<=96;seed++){
  if(isWatch(seed))continue
  const outer=startEncounter(seed,false,0,true,'ocean112').goal.hold!==12
  const initial=startEncounter(seed,outer,0,true,'ocean112','auto')
  assert.equal(initial.goal.hold,12)
  const row={seed,outer}
  const control=previous.runs.find(r=>r.seed===seed)
  for(const [name,jobs] of Object.entries(plans)){
    const trial=row[name]=run(structuredClone(initial),jobs,name)
    if(name!=='restoreOrder'){
      for(const [field,value] of Object.entries(control[name]))assert.deepEqual(trial[field],value)
    }
  }
  if(seed===41)row.skipThirdRestart=run(structuredClone(initial),[1,0],'skipThirdRestart')
  runs.push(row)
}
assert.equal(runs.length,64)
const totals={}
for(const name of Object.keys(plans)){
  const rows=runs.map(r=>r[name])
  const orders=rows.flatMap(r=>r.orders)
  totals[name]={
    occupied:rows.filter(r=>r.occupied!=null).length,
    credited:rows.filter(r=>r.credited!=null).length,
    anyCredit:rows.filter(r=>r.maxCredit>0).length,
    confirmedOrders:orders.length,
    changedOrders:orders.filter(r=>r.changed).length,
    resumedFromStationaryOrder:orders.filter(r=>!r.prior&&r.requested>0).length,
    thirdSpent:rows.filter(r=>r.spent===3).length,
    wins:rows.filter(r=>r.result==='win').length
  }
}
const changed=runs.filter(r=>r.restoreOrder.occupied!==r.quartersWorkshop.occupied).map(r=>r.seed)
const test=runs.find(r=>r.seed===41)
assert.equal(test.skipThirdRestart.occupied,1291)
assert.equal(test.skipThirdRestart.water,0)
assert.equal(test.skipThirdRestart.spent,3)
assert.equal(test.quartersWorkshop.occupied,null)
console.log(JSON.stringify({
 method:previous.method+' Four original policies checked against every recorded field in jobs118. restoreOrder runs Quarters then Workshop and restores pre-repair ordered speed instead of 16 kn. On #41 only, skipThirdRestart omits only the speed order following the third repair.',
 key:previous.key.replace('changed lists seeds where plans differ, treating occupied as boolean.', 'changed lists seeds with different physical occupancy timestamps between restoreOrder and quartersWorkshop.')+' occupied measures physical presence only and grants no credit. maxCredit is peak actual hold seconds. credited is first completed official hold. orders log post-repair speed requests (kn) confirmed against target speed, including unchanged settings. prior is ordered speed before repair. before is ordered speed immediately before the request. afterThirdExit is the first second outside the circle after ordering a third repair, even if already outside.',
 departures:runs.length,totals,changed,runs
}))
