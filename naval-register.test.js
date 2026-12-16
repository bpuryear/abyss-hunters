import test from 'node:test'
import assert from 'node:assert/strict'
import {navalRegister,crossingHull} from './naval-register.js'
import {startEncounter,planFor} from './planner.js'
import {fleets,vesselFor} from './regions.js'
import {encodeBattle,decodeBattle,record} from './single-check.js'
import {step} from './sim.js'
import {respond} from './combat-watch.js'
import {navalModel} from './models/naval.js'
import {weatherHull} from './weathering.js'

test('Coastal transit options do not replace the standard fleet',()=>{
  assert.equal(new Set(navalRegister.map(v=>v.model)).size,12)
  for(const key of ['','transit-constructor','transit-__proto__',null])assert.equal(crossingHull(key),undefined)
  const s=startEncounter(5,false,0,true,true)
  assert.equal(vesselFor(s.battle.c,'P6'),fleets[2][6])
  assert.equal(s.battle.c.transit,undefined)
  assert.equal(vesselFor({region:0,transit:'transit-oscar'},'P6'),fleets[0][6])
})

for(const unit of navalRegister){
  test(unit.name+' crosses, moves and reloads from the original orders',()=>{
    const mode='transit-'+unit.model
    for(const [seed,outer] of [[5,false],[1987,true]]){
      const inputs=[[0,mode,2+Number(outer),'manual']]
      const s=startEncounter(seed,outer,1,true,mode,'manual')
      if(s.battle.wake)s.battle.wake.automatic=true
      const v=s.contacts.find(v=>v.role==='Traffic'),x=v.x
      assert.equal(vesselFor(s.battle.c,v.id),unit)
      assert.equal(vesselFor(s.battle.c,'Sable'),fleets[2][3])
      assert.equal(v.kind,unit.kind)
      const plan=planFor(seed,mode,{outer,helm:'manual'})
      assert.equal(plan.opens,s.battle.traffic.opens)
      assert.equal(plan.opens-plan.closes,55+Math.round(unit.length*.19))
      record(inputs,s,'select',v.id)
      s.battle.selected=v.id
      for(let i=0;i<10;i++){step(s);respond(s)}
      assert.notEqual(v.x,x)
      const copy=decodeBattle(encodeBattle(s,inputs)).state
      assert.deepEqual(copy,s)
    }
  })
  test(unit.name+' keeps waterline, paint and a single draw at both levels',()=>{
    const m=weatherHull(navalModel(unit))
    assert.equal(m.children.length,1)
    const g=m.children[0].geometry
    assert.ok(g.boundingBox.min.y<0&&g.boundingBox.max.y>0)
    assert.ok(Math.abs(g.boundingBox.max.z-g.boundingBox.min.z-unit.length)<3)
    assert.ok(g.index.array.every(i=>i<g.attributes.position.count))
    assert.equal(g.attributes.position.count,g.attributes.color.count)
    m.userData.detail(false)
    assert.ok(g.drawRange.count>0&&g.drawRange.count<g.index.count)
    m.userData.detail(true)
    assert.equal(g.drawRange.count,g.index.count)
    m.userData.setDamage(1)
    m.children[0].material.dispose()
    g.dispose()
  })
}
