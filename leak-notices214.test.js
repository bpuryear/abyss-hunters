import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {advancePatch} from './patch.js'
import {integrity,waterReadout} from './integrity.js'

test('leaving the seabed reports the end of scraping while a breach continues to flood',()=>{
  const s=startEncounter(1987,false,0,true,'ocean207-2','manual')
  s.battle.wake.automatic=true
  order(s,'depth',220)
  while(s.time<87){
    step(s)
    respond(s)
  }
  assert.equal(s.battle.own.drive,1)
  const water=s.battle.own.water
  order(s,'depth',38)
  step(s)
  assert.equal(s.damage,'')
  assert.equal(s.log[0],'Keel scraping stopped.')
  assert.ok(s.battle.own.water>water)
  assert.equal(waterReadout(s.battle.own).trend,'Rising')
})

test('patch notice distinguishes one closed bay, partial relief and final closure',()=>{
  const own={...integrity(),drive:2,trim:1,latest:'trim',water:45}
  function complete(key){
    return advancePatch({own,patch:{key,remaining:1}})
  }
  assert.equal(complete('trim'),'Breach sealed in Trim. Flooding · speed limited')
  assert.equal(own.trim,0)
  assert.equal(own.drive,2)
  assert.equal(complete('drive'),'Leak reduced in Drive. Flooding · speed limited')
  assert.equal(own.drive,1)
  assert.equal(complete('drive'),'Breach sealed in Drive.')
  assert.equal(own.drive,0)
  assert.equal(own.water,45)
  assert.equal(waterReadout(own).summary,'Draining')
})
