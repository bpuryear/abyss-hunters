import test from 'node:test'
import assert from 'node:assert/strict'
import {newTheatre} from './breakwater.js'
import {fleets,regions,vesselFor} from './regions.js'
import {savePatrol,loadPatrol} from './save.js'
import {sortie,step} from './sim.js'

// Use regional departures, since a custom crossing overrides the scheduled P slot.
// Keep the expected actor and class independent of the register and slot lookup.
const substitutions=[
  // region, year, seed, contact, fleet slot, public name, class, model, Sable class
  [3,1917,4,'C04',0,'Petrel','U-27','u27','E class'],
  [3,1917,4,'C05',1,'Kelda','Gäa','gaa','E class'],
  [3,1917,4,'C06',2,'Tern','Huszár','huszar','E class'],
  [3,1917,6,'P7',7,'Transit','Flower','sloop','E class'],
  [0,1943,4,'C04',0,'Petrel','Type VIIC','viic','T class'],
  [0,1943,4,'C06',2,'Tern','Type 1936A','z36','T class'],
  [0,1943,5,'P6',6,'Transit','Flower class','flower','T class'],
  [1,1944,4,'C04',0,'Petrel','Type B1','b1','Gato class'],
  [1,1944,4,'P5',5,'Transit','Essex class','essex','Gato class'],
  [1,1944,7,'P8',8,'Transit','Cimarron class','cimarron','Gato class']
]

for(const [region,year,seed,id,slot,name,hull,model,player] of substitutions){
  test(year+' stock '+id+' '+name+' retains '+hull+' through patrol reload',()=>{
    function check(state){
      const {c,selected,traffic}=state.battle
      assert.equal(c.region,region)
      assert.equal(regions[c.region].year,year)
      assert.equal(c.transit,undefined)
      assert.equal(selected,id)
      const actor=state.contacts.find(v=>v.id===selected)
      assert.equal(actor.name,name)
      if(name==='Transit')assert.equal(traffic.slot,slot)
      const unit=vesselFor(c,actor.id)
      assert.equal(unit,fleets[region][slot])
      assert.equal(unit.model,model)
      assert.equal(unit.name,hull)
      assert.equal(unit.kind,actor.kind)
      const sable=vesselFor(c,'Sable')
      assert.equal(sable,fleets[region][3])
      assert.equal(sable.name,player)
      assert.equal(sable.model,undefined)
    }

    const state=sortie(newTheatre(seed,region),0)
    state.battle.selected=id
    step(state)
    check(state)
    const storage={getItem(key){return this[key]},setItem(key,value){this[key]=value}}
    assert.ok(savePatrol(state,storage))
    const restored=loadPatrol(storage).state
    check(restored)
    assert.deepEqual(restored,state)
  })
}
