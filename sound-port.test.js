import test from 'node:test'
import assert from 'node:assert/strict'
import {create,nextPatrol,step} from './sim.js'
import {clock,dockOrders,passageBrief} from './operations.js'

function victory(){
  const s=create(1746340732)
  Object.assign(s,{x:2500,y:-1000,time:1980,phase:'escape',hull:63.75,repairs:1,
    goal:{x:2500,y:-1000,radius:700,name:'Rendezvous'}})
  step(s)
  assert.equal(s.result,'win')
  return s
}

test('port compares both signed schedules and leaves the departure uncommitted',()=>{
  const prior=victory()
  const before=structuredClone(prior)
  const now=nextPatrol(prior,'rush'),yard=nextPatrol(prior,'yard')
  const html=dockOrders(now,yard)
  assert.deepEqual(prior,before)
  assert.equal(html.match(/<button/g).length,1)
  assert.equal(html.match(/type="radio"/g).length,2)
  assert.match(html,/value="rush" checked/)
  assert.match(html,/Repair kits<\/th><td>1<\/td><td>3<\/td>/)
  assert.match(html,/63.75%/)
  assert.match(html,/02:00/)
  for(const [i,gate] of now.operation.gates.entries()){
    const other=yard.operation.gates[i]
    assert.equal(gate.by-other.by,120)
    assert.ok(html.includes(gate.name+'</th><td>'+clock(gate.by)+'</td><td>'+clock(other.by)+'</td>'))
  }
  assert.equal(now.deadline,yard.deadline)
  assert.ok(html.includes(clock(now.deadline)))
  assert.doesNotMatch(passageBrief(yard),/confirmService|name="service"/)
})

test('rescue and critical carryover remain visible before service',()=>{
  const prior={...victory(),rescued:6,repairs:0,hull:0.25}
  const html=dockOrders(nextPatrol(prior,'rush'),nextPatrol(prior,'yard'))
  assert.match(html,/45 seconds/)
  assert.match(html,/0.25%.*Critical/)
  assert.match(html,/Repair kits<\/th><td>0<\/td><td>3<\/td>/)
})
