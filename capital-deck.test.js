import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {historical} from './historical.js'
import {vesselFor} from './regions.js'
import {weatherHull} from './weathering.js'

const unit=vesselFor({region:2},'P6')
const build=()=>historical(unit,1987)

test('Iowa is one outward-facing mesh at roster scale with a raised bow and clear landing area',()=>{
  const model=build()
  assert.equal(model.children.length,1)
  const {geometry,material}=model.children[0]
  assert.equal(geometry.index,null)
  geometry.computeBoundingBox()
  const {min,max}=geometry.boundingBox
  assert.deepEqual([min.x,max.x,min.z,max.z],[-unit.beam/2,unit.beam/2,-unit.length/2,unit.length/2])
  const {position,normal,color}=geometry.attributes
  assert.ok(position.count/3<20000)
  for(const a of [position,normal,color]){
    assert.equal(a.count,position.count)
    assert.ok(a.array.every(Number.isFinite))
  }
  // Only the final 12 cloth strips intentionally have two windings.
  const seen=new Set()
  const point=i=>position.getX(i)+','+position.getY(i)+','+position.getZ(i)
  for(let i=0;i<position.count-144;i+=3){
    const k=[point(i),point(i+1),point(i+2)].sort().join('/')
    assert.ok(!seen.has(k),'repeated face at '+i)
    seen.add(k)
    assert.ok(Math.abs(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))-1)<1e-5)
  }
  for(const [x,z,height] of [[0,-126,11.1214],[13,21,8.4],[0,104,8.513],[4,100,8.493]]){
    const [hit]=new Raycaster(new Vector3(x,60,z),new Vector3(0,-1,0)).intersectObject(model)
    assert.ok(hit&&Math.abs(hit.point.y-height)<.001&&hit.face.normal.y>.99)
  }
  weatherHull(model)
  assert.equal(material.defines.DECK_FINISH,1)
  assert.equal(historical(unit,1944).userData.deckFinish,undefined)
  assert.equal(historical({...unit,name:'Other'},1987).userData.flyPennant,undefined)
})

test('Iowa retains its painted hull across the detail transition and resumes the same pennant pose',()=>{
  const model=build(),fly=model.userData.flyPennant
  const geometry=model.children[0].geometry,{position,normal}=geometry.attributes
  const first=position.count-144
  fly(0,11,.3,3)
  const pose=position.array.slice()
  fly(.23,11,.3,3)
  assert.deepEqual(pose.subarray(0,first*3+6),position.array.subarray(0,first*3+6))
  assert.notDeepEqual(pose.subarray(first*3),position.array.subarray(first*3))
  for(const a of [position,normal])assert.deepEqual(a.updateRanges,[{start:first*3,count:432}])
  const revision=position.version
  fly(0,11,.3,1.14)
  assert.equal(position.version,revision)
  assert.ok(geometry.drawRange.count>0&&geometry.drawRange.count<.8*position.count)
  assert.equal(geometry.drawRange.count%3,0)
  fly(0,11,.3,1.15)
  assert.equal(geometry.drawRange.count,Infinity)
  assert.deepEqual(position.array,pose)
  fly(2,11,.3,3)
  assert.deepEqual(position.array,pose)
})

test('all nine painted ends face outwards in both ranges',()=>{
  const model=build(),geometry=model.children[0].geometry
  const lights=geometry.userData.deckLights
  assert.equal(lights.length,9)
  for(const ppm of [1,3]){
    model.userData.flyPennant(.5,10,0,ppm)
    for(const [x,y,z] of lights){
      const side=Math.sign(z),origin=new Vector3(x+.07,y+.03,z+side)
      const [hit]=new Raycaster(origin,new Vector3(0,0,-side)).intersectObject(model)
      assert.ok(hit&&Math.abs(hit.distance-1)<.001&&side*hit.face.normal.z>.99)
    }
  }
})
