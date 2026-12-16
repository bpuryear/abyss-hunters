import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Raycaster,Vector3} from 'three'
import {historical} from './historical.js'
import {regions,vesselFor} from './regions.js'

function pair(year,name){
  const region=regions.findIndex(r=>r.year===year)
  const unit=vesselFor({region},'Sable')
  assert.equal(unit.name,name)
  return [historical(unit,year,false),historical(unit,year,true)]
}

// Sample the visible walking surfaces off centre, clear of rails and masts.
function platform(model,z,x=.8){
  const ray=new Raycaster(new Vector3(x,20,z),new Vector3(0,-1,0))
  const [hit]=ray.intersectObject(model)
  assert.ok(hit&&hit.face.normal.y>.99,'expected horizontal deck at z='+z)
  return hit.point.y
}

test('1944 player Gato has a raised central bridge and lower platforms within the original footprint',()=>{
  const [standard,player]=pair(1944,'Gato class')
  const before=new Box3().setFromObject(standard,true)
  const after=new Box3().setFromObject(player,true)
  for(const axis of ['x','z']){
    assert.equal(after.min[axis],before.min[axis])
    assert.equal(after.max[axis],before.max[axis])
  }
  const top=platform(player,-2)
  for(const z of [-7.2,3.2]){
    const walk=platform(player,z)
    assert.ok(walk>6&&walk<platform(standard,z)-1,'lower lookout platform at z='+z)
    assert.ok(top-walk>1.4,'distinct step up to the bridge')
  }
})

test('1943 player bridge has a raised rim, inset floor and a low open walk behind it',()=>{
  const [standard,player]=pair(1943,'T class')
  const before=new Box3().setFromObject(standard,true)
  const after=new Box3().setFromObject(player,true)
  assert.ok(before.containsBox(after))
  assert.deepEqual(after.min,before.min)
  for(const axis of ['x','z'])assert.equal(after.max[axis],before.max[axis])
  for(const sign of [-1,1]){
    const rim=platform(player,-5,sign*1.5)
    const floor=platform(player,-5,sign*.8)
    const walk=platform(player,1,sign*.8)
    assert.ok(rim-floor>1.35&&floor-walk>.5)
    assert.ok(walk<platform(standard,1)-1.5)
    assert.ok(rim>platform(standard,-5)+.75)
  }
  assert.equal(player.children.length,1)
  assert.ok(player.children[0].geometry.attributes.position.count/3<3600)
})
