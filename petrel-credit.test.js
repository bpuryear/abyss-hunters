import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {openingOrders,withdrawal} from './theatre-ui.js'
import {blocked} from './traffic.js'

const damaged='Petrel damaged. Sink Petrel to unlock the exit hold.'
function advance(s,until){
  while(s.time<until&&!s.result){step(s);respond(s)}
  assert.equal(s.time,until)
}
function drill(){
  const s=startEncounter(1987,false,0,true,'ocean')
  s.battle.wake.automatic=true
  order(s,'guide')
  assert.ok(order(s,'fire'))
  advance(s,35)
  return s
}

test('Petrel credit follows the reported assignment independently of the route and selected unit',()=>{
  const s=drill(),b=s.battle
  assert.match(openingOrders(s),/^Hunt Petrel/)
  assert.ok(b.guided)
  assert.equal(s.goal.name,'East exit')
  for(const time of [36,41]){
    advance(s,time)
    assert.equal(openingOrders(s),damaged)
    assert.ok(b.guided&&!b.secured)
    assert.equal(s.goal.name,'East exit')
    assert.equal(b.plan.seconds,0)
  }
  b.selected='C06'
  order(s,'divert')
  order(s,'heading',270)
  assert.equal(b.selected,'C06')
  assert.equal(b.guided,false)
  assert.match(s.goal.name,/West/)
  const before=structuredClone(s)
  assert.equal(openingOrders(s),damaged)
  assert.deepEqual(s,before)
})

test('An undisclosed or unrelated impact never changes the assignment',()=>{
  const s=drill()
  advance(s,36)
  for(const fields of [{survey164:true,seen164:{C06:true}},{assigned:'C05',index:1},
    {withdrawnAt:0},{expiredAt:36},{duty:{mode:'sealed'}},{secured:36}]){
    const other={...s,battle:{...s.battle,...fields}}
    assert.doesNotMatch(openingOrders(other),/damaged|Sink Petrel/)
  }
  assert.doesNotMatch(openingOrders({...s,result:'loss'}),/damaged|Sink Petrel/)
})

test('A clear exit counts nothing after damage and starts counting after assignment credit',()=>{
  const s=drill(),b=s.battle
  advance(s,36)
  assert.ok(order(s,'fire'))
  advance(s,70)
  s.x=s.goal.x
  s.y=s.goal.y
  advance(s,71)
  assert.equal(blocked(s),false)
  assert.equal(openingOrders(s),damaged)
  assert.equal(b.plan.seconds,0)
  advance(s,72)
  assert.equal(b.secured,72)
  assert.doesNotMatch(openingOrders(s),/damaged|Sink Petrel/)
  assert.equal(b.plan.seconds,1)
  assert.match(withdrawal(s),/11 s remaining/)
  advance(s,83)
  assert.equal(s.result,'win')
})
