import test from 'node:test'
import assert from 'node:assert/strict'
import {commandWatch} from './command-watch.js'
import {startEncounter} from './planner.js'
import {decodeBattle,pilotDrill} from './single-check.js'
import {order,step} from './sim.js'
import {patrolTask} from './patrol-task.js'

test('patrol task keeps the local deadline, report and remaining patrol time distinct',()=>{
  const {state}=decodeBattle('[99,7,1319,[[0,"ocean204-2",0,"manual"],[0,"speed",0],[160,"bookExit",null],[1315,"survey","Visual"]],2423851953]')
  const view=patrolTask(state)
  assert.match(view.deadline,/Assignment 0:01/)
  assert.equal(view.next,'Report in 8 s')
  assert.match(view.orders,/Patrol 98:01 left/)
  step(state)
  const expired=patrolTask(state)
  assert.equal(expired.task,'Free patrol')
  assert.match(expired.exception,/Assignment expired · Patrol continues/)
  assert.equal(expired.next,'Report in 7 s')
})

test('a saved repair shows the selected booking, live restriction and earliest pending report',()=>{
  const {state}=decodeBattle('[95,28,415,[[0,"ocean199-2",0,"manual"],[415,"support",0],[415,"repair",null],[415,"survey","Visual"],[415,"bookExit",null]],2231184264]')
  const before=JSON.stringify(state)
  const view=patrolTask(state)
  assert.equal(view.task,'Hunt Petrel')
  assert.match(view.deadline,/East booked · 90 s/)
  assert.equal(view.next,'Report in 12 s')
  assert.match(view.exception,/Leak contained · Drive limited · Repair 60 s/)
  assert.equal(JSON.stringify(state),before)
})

test('sealed watch reveals the station check only on dispatch and updates after shore relief',()=>{
  const s=startEncounter(9,false,0,true,'ocean112')
  const task=()=>patrolTask(s,'',commandWatch(s))
  while(s.time<59)step(s)
  assert.equal(task().task,'Orders at 01:00')
  assert.doesNotMatch(task().orders,/Recall|Relief|900 m/)
  step(s)
  assert.match(task().task,/Recall · Beyond 900 m/)
  assert.match(task().deadline,/03:00.*Miss.*22:00/)
  assert.equal(order(s,'handover'),true)
  assert.match(task().task,/Return via East exit/)
  assert.match(task().deadline,/210 s hold/)
})

for(const [seed,forecast] of [[512345145,'East · Est. hold end 21:44'],[512345241,'East · No hold by 22:00']]){
  test('Pilot transfer '+seed+' shows the current forecast and changes it on selection',()=>{
    const {state:s}=pilotDrill(seed)
    const view=()=>patrolTask(s,'',commandWatch(s))
    const before=structuredClone(s)
    assert.equal(view().next,forecast)
    assert.match(view().deadline,/210 s hold · Patrol ends 22:00/)
    assert.match(view().orders,/Auto.*Selected · East exit.*Alternate · West exit/s)
    assert.deepEqual(s,before)
    assert.ok(order(s,'selectExit'))
    assert.equal(view().task,'Return via West exit')
    assert.match(view().deadline,/12 s hold/)
    assert.match(view().next,/^West · /)
    assert.match(view().orders,/Manual/)
    assert.equal(s.targetHeading,before.targetHeading)
  })
}
