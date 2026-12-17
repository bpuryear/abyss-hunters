import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {historical} from './historical.js'
import {fleets,vesselFor} from './regions.js'
import {weatherHull} from './weathering.js'

const ship=vesselFor({region:2},'P5')
const build=()=>weatherHull(historical(ship,1987))
const point=(a,i)=>new Vector3().fromBufferAttribute(a,i)

test('Only the scheduled 1987 Invincible gets this island and air group',()=>{
  assert.equal(ship.name,'Invincible')
  assert.equal(historical(ship,1944).userData.aerials,undefined)
  for(const unit of fleets.flat()){
    if(unit.shape==='carrier'&&unit!==ship)assert.equal(historical(unit,1987).userData.aerials,undefined)
  }
  assert.equal(vesselFor({region:2,transit:'transit-perry'},'P5').model,'perry')
  const model=build()
  assert.equal(model.children.length,1)
  const [{geometry:g,material}]=model.children
  assert.equal(material.defines.ABYSS_R05,1)
  assert.equal(g.groups.length,0)
  assert.equal(g.boundingBox.getSize(new Vector3()).z,ship.length)
  const {position,normal,color}=g.attributes
  assert.ok(position.count<18000*3)
  for(const attr of [position,normal,color]){
    assert.equal(attr.count,position.count)
    assert.ok(attr.array.every(Number.isFinite))
  }
  for(let i=0;i<normal.count;i++)assert.ok(Math.abs(point(normal,i).length()-1)<1e-5)
  const height=x=>30-new Raycaster(new Vector3(x,30,-98),new Vector3(0,-1,0))
    .intersectObject(model)[0].distance
  // Look up beneath the hangar overhang, outside the waterline hull.
  for(const [x,z] of [[7,95],[-7,95],[3,-101],[-3,-101]]){
    const underside=new Raycaster(new Vector3(x,8,z),new Vector3(0,1,0)).intersectObject(model)[0]
    assert.ok(Math.abs(underside.point.y-10)<.001)
  }
  assert.ok(height(-7)>16)
  assert.ok(Math.abs(height(6)-14.6)<.001)
})

test('Aircraft and tractor sit on the starboard deck, clear of the marked lane and each other',()=>{
  const model=build(),p=model.children[0].geometry.attributes.position
  const {craft}=model.userData
  assert.deepEqual(craft.map(c=>c.name),['Rescue','Tractor','Harrier'])
  const spans=[]
  for(const {name,ranges} of craft){
    const min=new Vector3(Infinity,Infinity,Infinity),max=min.clone().negate()
    for(const [a,b] of ranges)for(let i=a;i<b;i++){
      const q=point(p,i)
      min.min(q)
      max.max(q)
    }
    assert.ok(Math.abs(min.y-14.6)<.001,name)
    assert.ok(min.x>4.33&&max.x<13,name)
    if(name==='Harrier'){
      assert.ok(max.x-min.x>7.5)
      assert.ok(max.z-min.z>13.7)
    }
    for(const [a,b] of spans)assert.ok(min.z>b||max.z<a,name)
    spans.push([min.z,max.z])
  }
})

test('Both aerials and the foredeck rails pivot rigidly with the clock and stop at range',()=>{
  const model=build(),{aerials,launcher,animateDeck}=model.userData
  const g=model.children[0].geometry,p=g.attributes.position,n=g.attributes.normal
  const draw=(time,near=true,loss=0)=>animateDeck(time,13,.2,near,loss)
  assert.equal(aerials.length,2)
  const rigs=aerials.concat(launcher)
  const original=p.clone()
  draw(1.37)
  const first=p.array.slice(),version=p.version
  for(const {pivot,ranges:[[start,end]]} of rigs){
    const center=new Vector3(...pivot)
    let moved=0
    for(let i=start;i<end;i++){
      const a=point(p,i),b=point(original,i)
      moved=Math.max(moved,a.distanceTo(b))
      assert.equal(a.y,b.y)
      assert.ok(Math.abs(a.distanceTo(center)-b.distanceTo(center))<1e-5)
      assert.ok(Math.abs(point(n,i).length()-1)<1e-5)
    }
    assert.ok(moved>.3)
  }
  draw(1.37)
  assert.equal(p.version,version)
  draw(5,false)
  assert.ok(g.drawRange.count<.75*p.count)
  const distant=p.version
  draw(6,false)
  assert.equal(p.version,distant)
  draw(1.37)
  assert.equal(g.drawRange.count,Infinity)
  assert.deepEqual(p.array,first)
  draw(3,true,2)
  const damaged=p.version
  draw(4,true,2)
  assert.equal(p.version,damaged)
  for(const {ranges:[[a,b]]} of rigs){
    assert.deepEqual(p.array.slice(3*a,3*b),original.array.slice(3*a,3*b))
  }
})
