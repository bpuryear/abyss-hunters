import {test} from 'node:test'
import assert from 'node:assert/strict'
import {nextPatrol,order,step} from './sim.js'

const prior={seed:1987,time:2400,hull:75,repairs:1,rescued:0,result:'win'}
function run(s,until=()=>false) {
  while(!s.result && !until()) step(s)
}
function leg(s) {
  const phase=s.phase
  order(s,'heading',Math.atan2(s.goal.x-s.x,s.goal.y-s.y)*180/Math.PI)
  order(s,'speed',20)
  order(s,'depth',20)
  if(phase!=='escort'){
    run(s,()=>Math.hypot(s.x-s.goal.x,s.y-s.goal.y)<=1100)
    order(s,'speed',10)
  }
  run(s,()=>s.phase!==phase)
}

test('Sound Passage carries hull and stores or exchanges 120 seconds for a refit',()=>{
  const rush=nextPatrol(prior,'rush')
  const yard=nextPatrol(prior,'yard')
  assert.deepEqual([rush.hull,rush.repairs],[75,1])
  assert.deepEqual([yard.hull,yard.repairs],[100,3])
  for(let i=0;i<2;i++) assert.equal(rush.operation.gates[i].by-yard.operation.gates[i].by,120)
  const swift=nextPatrol({...prior,time:1800},'rush')
  assert.equal(swift.goal.by-rush.goal.by,100)
  assert.throws(()=>nextPatrol({...prior,result:'loss'},'yard'))
  assert.throws(()=>nextPatrol({...rush,result:'win'},'rush'))
})

test('both refits meet a moving Orla on varied routes using one bearing per leg',()=>{
  for (const seed of [1987,1,27,102,212,555,1988,2025,12345,77777,987654,677891]){
    for(const refit of ['yard','rush']){
      const s=nextPatrol({...prior,seed,time:2699},refit)
      leg(s)
      leg(s)
      assert.equal(s.phase,'escort')
      const copy=JSON.parse(JSON.stringify(s))
      leg(s)
      leg(copy)
      assert.deepEqual(s,copy)
      assert.equal(s.result,'win',seed)
      assert.equal(s.hull,refit==='rush'?75:100)
    }
  }
})

test('the rescued pilot removes 15 seconds from each marking window',()=>{
  const alone=nextPatrol(prior,'yard')
  const aided=nextPatrol({...prior,rescued:6},'yard')
  leg(alone)
  leg(aided)
  assert.equal(alone.time-aided.time,15)
  assert.equal(aided.operation.hold,45)
  assert.equal(aided.phase,'east')
})

test('excess speed gives no credit and Orla reaches West on schedule',()=>{
  const s=nextPatrol(prior,'rush')
  order(s,'depth',20)
  run(s)
  assert.equal(s.time,s.goal.by)
  assert.equal(s.progress,0)
  assert.equal(s.operation.ferryLeg,1)
  assert.match(s.reason,/West buoy/)
  const orla=s.world.vessels[1]
  assert.equal(orla.x,s.goal.x)
  assert.equal(orla.y,s.goal.y)
})

test('ferry turns independently at West and closes East without a second mark',()=>{
  const s=nextPatrol(prior,'yard')
  leg(s)
  order(s,'speed',0)
  run(s)
  assert.equal(s.time,s.goal.by)
  assert.equal(s.operation.ferryLeg,2)
  assert.match(s.reason,/East buoy/)
})

test('buoy success does not complete the escort',()=>{
  const s=nextPatrol(prior,'rush')
  leg(s)
  leg(s)
  order(s,'depth',30)
  order(s,'speed',0)
  run(s)
  assert.equal(s.time,s.deadline)
  assert.match(s.reason,/escort window/)
})
