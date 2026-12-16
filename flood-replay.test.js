import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {record,encodeBattle,decodeBattle} from './single-check.js'
import {patrolTask} from './patrol-task.js'
import {damageSheet} from './damage-sheet.js'
import {speedLimit} from './speed-limit.js'
import {waterReadout} from './integrity.js'

test('a sealed boat resumes at the water limit and recovers its standing speed order',()=>{
  const mode='ocean207-2',inputs=[[0,mode,0,'manual']]
  const s=startEncounter(1987,false,0,true,mode,'manual')
  s.battle.wake.automatic=true
  function command(key,value){
    order(s,key,value)
    record(inputs,s,key,value)
    if(key==='repair')respond(s)
  }
  function tick(state){
    step(state)
    respond(state)
    assert.ok(!state.result)
  }
  function advance(t){while(s.time<t)tick(s)}

  // Ground, leave the seabed, then delay repairs until the leak has spread.
  command('depth',220)
  advance(87)
  assert.equal(s.battle.own.drive,1)
  command('depth',38)
  command('speed',0)
  advance(660)
  assert.deepEqual(s.battle.own.rooms,[200,187,187])
  command('repair')
  advance(720)
  assert.equal(s.hull,100)
  assert.equal(waterReadout(s.battle.own).leak,false)
  assert.equal(s.battle.own.water,334)
  assert.ok(s.log.some(text=>text.includes("Leaks sealed. Draining. Water max 6 kn.")))
  command('speed',23)
  advance(735)
  assert.equal(s.battle.own.water,274)
  assert.deepEqual(speedLimit(s),{cause:'Water',max:6})
  assert.equal(s.speed,6)

  assert.equal(patrolTask(s).exception,'Water 45% · Draining')
  assert.match(patrolTask(s).orders,/Water max 6 kn/)
  assert.match(damageSheet(s),/Draining automatically · Dry ~13:24/)
  const saved=decodeBattle(encodeBattle(s,inputs))
  assert.deepEqual(saved.inputs,inputs)
  assert.deepEqual(saved.state,s)
  while(s.time<804){
    tick(s)
    tick(saved.state)
    assert.deepEqual(saved.state,s)
    if(s.time===765){
      assert.equal(patrolTask(s).exception,'Water 25% · Draining')
      assert.match(patrolTask(s).orders,/Water max 16 kn/)
    }
    if(s.time===801)assert.equal(patrolTask(s).exception,'Water 1% · Draining')
    if(s.time===803)assert.equal(patrolTask(s).exception,'Water <1% · Draining')
    assert.equal(s.targetSpeed,23)
    assert.equal(s.battle.own.water,Math.max(0,334-4*(s.time-720)))
  }
  assert.doesNotMatch(patrolTask(s).exception,/Water|Draining/)
  assert.doesNotMatch(damageSheet(s),/Draining automatically/)
  assert.deepEqual(s.battle.own.rooms,[0,0,0])
  assert.deepEqual(speedLimit(s),{cause:'',max:28})
  assert.equal(s.speed,23)
})

test('falling water during an active leak does not promise automatic recovery',()=>{
  const s=startEncounter(1987,false,0,true,'ocean207-2','manual')
  Object.assign(s.battle.own,{helm:1,water:150,rooms:[0,150,0]})
  s.battle.pumping=true
  assert.match(patrolTask(s).exception,/Water 25% falling/)
  assert.doesNotMatch(damageSheet(s),/Draining automatically/)
})

test('residual drainage cannot displace a grounding or missed exit warning',()=>{
  const s=startEncounter(1987,false,0,true,'ocean207-2','manual')
  s.time=s.deadline-1
  s.battle.pressure.grounded=true
  Object.assign(s.battle.own,{water:6,rooms:[0,6,0]})
  const view=patrolTask(s)
  assert.equal(view.exception,'Grounded · Too little time to exit')
  assert.match(view.orders,/Water 1% · Draining/)
})
