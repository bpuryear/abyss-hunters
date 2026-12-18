import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {lampMount,navalModel} from './models/naval.js'
import {signalLights} from './models/signal-light.js'

// The twelve bolt caps in wartime_light.py form a ring just beyond the
// shutter. Find them at rest, then follow the packed steel independently
// of the angles and transforms used by the optical insert.
function boltRing(position,{base,joint,side,range}){
  const pivot=new Vector3(...base).add(new Vector3(...joint))
  const forward=new Vector3(side??0,0,side?0:1)
  const indices=[],point=new Vector3()
  for(let i=range[1];i<range[2];i++){
    if(point.fromBufferAttribute(position,i).sub(pivot).dot(forward)>.457)indices.push(i)
  }
  assert.equal(indices.length,216)
  return label=>{
    const axis=new Vector3()
    for(const i of indices)axis.add(point.fromBufferAttribute(position,i))
    axis.divideScalar(indices.length).sub(pivot)
    assert.ok(Math.abs(axis.length()-.458)<1e-5,label+' cap depth')
    axis.normalize()
    // The disc sits between the reflector (.338) and shutters (.3475).
    const center=pivot.clone().addScaledVector(axis,.343)
    return {axis,center}
  }
}

for(const model of ['tribal','river','z36','flower']){
  test(model+' lenses follow the steel through a full sweep, pause and reset',()=>{
    const ship=navalModel({model}),display=signalLights()
    const {lamps,animateDeck}=ship.userData
    assert.deepEqual(lamps.map(m=>m.side??0),model==='flower'?[-1,1]:[0])
    assert.deepEqual(lampMount({model}).range,lamps.at(-1).range)
    const position=ship.children[0].geometry.attributes.position
    const rings=lamps.map(m=>boltRing(position,m))
    ship.position.set(37,2,-114)
    ship.rotation.set(.06,1.3,-.12)
    function sample(time,near=true,loss=false){
      animateDeck(time,0,0,near,loss)
      display(ship)
      ship.updateMatrixWorld()
      const lenses=ship.getObjectsByProperty('name','Signal lens')
      assert.equal(lenses.length,rings.length)
      return lenses.map((lens,i)=>{
        const label=model+' '+i+' at '+time
        const {axis,center}=rings[i](label)
        center.applyMatrix4(ship.matrixWorld)
        axis.transformDirection(ship.matrixWorld)
        assert.ok(lens.getWorldPosition(new Vector3()).distanceTo(center)<1e-5,label+' center')
        assert.ok(lens.getWorldDirection(new Vector3()).distanceTo(axis)<1e-5,label+' axis')
        return lens.matrixWorld.clone()
      })
    }
    const rest=sample(0)
    for(let frame=1;frame<288;frame++)sample(frame/24)
    assert.deepEqual(sample(12),rest)
    const moving=sample(4)
    assert.notDeepEqual(moving,rest)
    assert.deepEqual(sample(4),moving)
    assert.deepEqual(sample(4,false),rest)
    assert.deepEqual(sample(4),moving)
    assert.deepEqual(sample(4,true,true),rest)
  })
}

test('one rack reuses at most two lenses across crossings and detaches on exit',()=>{
  for(const model of ['grisha','viic','unknown'])assert.equal(lampMount({model}),undefined)
  assert.equal(lampMount(null),undefined)
  const display=signalLights(),pair=navalModel({model:'flower'}),single=navalModel({model:'river'})
  const name='Signal lens'
  display(pair)
  const lenses=pair.getObjectsByProperty('name',name)
  assert.equal(lenses.length,2)
  for(let i=0;i<3;i++){
    display(single)
    assert.equal(pair.getObjectByName(name),undefined)
    assert.equal(single.getObjectsByProperty('name',name).length,2)
    const visible=[]
    single.traverseVisible(o=>{if(o.name===name)visible.push(o)})
    assert.equal(visible.length,1)
    assert.equal(visible[0],lenses[0])
    display(null)
    assert.equal(single.getObjectByName(name),undefined)
    display(pair)
    const reused=pair.getObjectsByProperty('name',name)
    assert.equal(reused.length,2)
    visible.length=0
    pair.traverseVisible(o=>{if(o.name===name)visible.push(o)})
    assert.equal(visible.length,2)
    reused.forEach((lens,j)=>assert.equal(lens,lenses[j]))
  }
})
