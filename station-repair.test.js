import test from 'node:test'
import assert from 'node:assert/strict'
import {damageSheet} from './damage-sheet.js'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'

function gale(seed,time){
  const s=startEncounter(seed,false,0,true,'ocean112','auto')
  order(s,'depth',0)
  while(s.time<time&&!s.result)step(s)
  return s
}

test('Sealed Gale watches at 01:15 reverse the value of a repair at the station check',()=>{
  for(const seed of [3,12]){
    const s=gale(seed,75)
    const before=structuredClone(s)
    const sheet=damageSheet(s)
    assert.deepEqual(s,before)
    assert.match(sheet,seed===3?/Recall · beyond 900 m/:/Relief · within 900 m/)
    assert.match(sheet,/Repair would end 02:15/)
    assert.match(sheet,/No restart assumed/)
    for(const repair of [false,true]){
      const a=structuredClone(s)
      if(repair)order(a,'repair')
      while(a.time<180&&!a.result)step(a)
      assert.equal(a.time,180)
      const {duty,secured}=a.battle
      const distance=Math.ceil(Math.hypot(a.x-duty.x,a.y-duty.y))
      assert.equal(!!secured,repair===(seed===12))
      assert.ok(sheet.includes((repair?'Repair now':'Current orders')+' · '+distance+' m · '+(secured?'meets':'misses')+' order'))
      assert.equal(a.hull,repair?85.75:60.75)
    }
  }
})

test('Damage shows only the active repair, respects dispatch and does not offer a spent kit',()=>{
  const s=gale(12,59)
  assert.doesNotMatch(damageSheet(s),/from start at 03:00|Repair now/)
  step(s)
  assert.match(damageSheet(s),/Repair now/)
  assert.doesNotMatch(damageSheet({...s,repairs:0}),/Repair now|Repair would end/)
  while(s.time<125)step(s)
  order(s,'repair')
  const live=damageSheet(s,true)
  assert.match(live,/Repair ends 03:05/)
  assert.match(live,/Set speed after repair/)
  assert.doesNotMatch(live,/Repair now|Repair would end/)
  while(s.time<180&&!s.result)step(s)
  assert.doesNotMatch(damageSheet(s),/from start at 03:00|Repair now/)
})
