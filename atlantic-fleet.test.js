import test from 'node:test'
import assert from 'node:assert/strict'
import {historical} from './historical.js'
import {weatherHull} from './weathering.js'
import {fleets,vesselFor} from './regions.js'
import {tender} from './models/atlantic-studio.js'

const units=['C04','P9','C05','P7'].map(id=>vesselFor({region:2},id)).concat(tender)
for(const unit of units)test(unit.name+' has one finite exterior and preserves the hull envelope',()=>{
  const root=historical(unit,1987)
  assert.equal(root.children.length,1)
  const geometry=root.children[0].geometry,{normal,color,position}=geometry.attributes
  assert.equal(normal.count,position.count)
  assert.equal(color.count,position.count)
  for(const a of [normal,color,position])assert.ok(a.array.every(Number.isFinite))
  for(let i=0;i<normal.count;i++){
    assert.ok(Math.abs(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))-1)<1e-5,'face or vertex '+i)
  }
  const sub=unit.kind==='sub'
  assert.ok(position.count/3<(sub?2200:11000))
  geometry.computeBoundingBox()
  for(const {x,z} of [geometry.boundingBox.min,geometry.boundingBox.max]){
    // Rail tube ends can extend just beyond the sheer line.
    assert.ok(Math.abs(Math.abs(z)-unit.length/2)<.05)
    if(unit!==tender)assert.ok(Math.abs(Math.abs(x)-unit.beam*(sub?.675:.5))<.05)
  }
  weatherHull(root)
  for(const stage of [1,2,0])root.userData.setDamage(stage)
  assert.equal(typeof root.userData.flyPennant,sub?'undefined':'function')
})

for(const unit of units.slice(2))test(unit.name+' retires fine lines and animates only the cloth',()=>{
  const root=historical(unit,1987),move=root.userData.flyPennant
  const geometry=root.children[0].geometry,{position,normal}=geometry.attributes
  const start=(position.count-144)*3
  move(0,10,.25)
  const shape=position.array.slice(),lighting=normal.array.slice()
  move(.125,10,.25)
  assert.deepEqual(shape.subarray(0,start+6),position.array.subarray(0,start+6),'fixed mast edge')
  assert.deepEqual(lighting.subarray(0,start),normal.array.subarray(0,start))
  assert.notDeepEqual(shape.subarray(start),position.array.subarray(start))
  assert.notDeepEqual(lighting.subarray(start),normal.array.subarray(start))
  for(const a of [position,normal])assert.deepEqual(a.updateRanges,[{start,count:432}])
  const version=position.version
  move(.5,10,.25,1)
  assert.equal(position.version,version)
  assert.ok(geometry.drawRange.count>0&&geometry.drawRange.count<position.count*.85)
  assert.equal(geometry.drawRange.count%3,0)
  move(2,10,.25,1.2)
  assert.equal(geometry.drawRange.count,Infinity)
  assert.deepEqual(position.array,shape)
  assert.deepEqual(normal.array,lighting)
})

test('tender stays in the studio and other periods do not inherit pennants',()=>{
  assert.ok(!fleets.flat().some(u=>u.name===tender.name||u.studio))
  for(const unit of units.slice(2,4))assert.equal(historical(unit,1944).userData.flyPennant,undefined)
})

test('Haldor exports the entire hanging assembly including both lines',()=>{
  const root=historical(tender,1987)
  const {start,end,pivot}=root.userData.hoist
  const g=root.children[0].geometry,p=g.attributes.position
  root.userData.flyPennant(0,0,0,0)
  assert.equal(end,g.drawRange.count)
  assert.equal(start%3,0)
  for(const sign of [-1,1]){
    const x=pivot[0]+sign*.4
    for(const y of [pivot[1],pivot[1]-10.6]){
      const ring=new Set()
      for(let i=start;i<end;i++){
        const radius=Math.hypot(p.getX(i)-x,p.getZ(i)-pivot[2])
        if(Math.abs(radius-.108)<.001&&Math.abs(p.getY(i)-y)<.001)
          ring.add(p.getX(i)+','+p.getZ(i))
      }
      assert.equal(ring.size,6,'complete end ring on each line')
    }
  }
})
