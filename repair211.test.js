import assert from 'node:assert/strict'
import test from 'node:test'
import {stableRepair,repairNotice} from './helm.js'
import {decodeBattle} from './single-check.js'

const fixture='[95,28,415,[[0,"ocean199-2",0,"manual"],[415,"support",0],[415,"repair",null],[415,"survey","Visual"]],3684468380]'

test('corner repair requires zero water and no further inflow',()=>{
  const {state:s}=decodeBattle(fixture)
  const before=structuredClone(s)
  assert.equal(stableRepair(s),true)
  assert.deepEqual(s,before)
  const m=s.battle.own
  m.water=1
  assert.equal(stableRepair(s),false)
  m.water=0
  m.trim=1
  assert.equal(stableRepair(s),false)
  m.trim=0
  m.drive=2
  assert.equal(stableRepair(s),false)
  m.drive=0
  assert.equal(stableRepair(s),true)
})

test('ongoing or critical structural damage overrides a dry repair',()=>{
  const {state:s}=decodeBattle(fixture)
  s.hull=49
  assert.equal(stableRepair(s),false)
  s.hull=50
  assert.equal(stableRepair(s),true)
  s.damage='Grounding'
  assert.equal(stableRepair(s),false)
  s.damage=''
  s.repairing=0
  assert.equal(stableRepair(s),false)
})

test('a crossing update on the same tick as damage stays visible',()=>{
  const notice='Sable hit. Drive damaged · speed limited.'
  assert.equal(repairNotice(notice),true)
  assert.equal(repairNotice(notice+' Flooding. East exit closed.'),false)
  assert.equal(repairNotice('Drive restored. Leaks sealed.'),false)
})
