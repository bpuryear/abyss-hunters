import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {historical} from './historical.js'
import {fleets,vesselFor} from './regions.js'
import {batteryPose,secondaryPose} from './models/iowa-motion.js'
import {weatherHull} from './weathering.js'

const ship=vesselFor({region:2},'P6')
const build=()=>historical(ship,1987)
const channels=root=>root.userData.battery.flatMap(t=>t.rifles)
const vector=(p,i)=>new Vector3().fromBufferAttribute(p,i)

test('Only scheduled 1987 Iowa gets the new battery and plating',()=>{
  assert.equal(ship.name,'Iowa')
  assert.equal(historical(ship,1944).userData.battery,undefined)
  for(const fleet of fleets)for(const unit of fleet){
    if(unit===ship||unit.shape!=='capital')continue
    assert.equal(historical(unit,1987).userData.battery,undefined,unit.name)
  }
  const boat=weatherHull(build())
  const [{geometry:g,material}]=boat.children
  assert.equal(boat.children.length,1)
  assert.equal(g.groups.length,0)
  assert.equal(material.defines.ABYSS_IOWA,1)
  assert.equal(boat.userData.battery.length,3)
  assert.equal(channels(boat).length,9)
  assert.deepEqual(g.boundingBox.getSize(new Vector3()).toArray().filter((_,i)=>i!==1),[33,270])
  const {position,normal,color}=g.attributes
  assert.ok(position.count<20000*3)
  for(const a of [position,normal,color]){
    assert.equal(a.count,position.count)
    assert.ok(a.array.every(Number.isFinite))
  }
  for(let i=0;i<normal.count;i++)
    assert.ok(Math.abs(vector(normal,i).length()-1)<1e-5,'normal '+i)
})

test('All nine main bores have recessed floors, lips and alternating internal ridges',()=>{
  const boat=build()
  for(const [i,t] of boat.userData.battery.entries()){
    const sign=i===2?-1:1
    for(const r of t.rifles){
      const [x,y,z]=r.pivot
      const ray=dx=>new Raycaster(new Vector3(x+dx,y,z-sign*20),new Vector3(0,0,sign))
        .intersectObject(boat)[0].distance
      const floor=ray(.016),rim=ray(.366)
      assert.ok(Math.abs(rim-1.44)<.001)
      assert.ok(Math.abs(floor-rim-.84)<.001)
      assert.ok(ray(.24)>rim&&ray(.24)<floor)
    }
  }
})

test('Battery movement is rigid, independent per rifle and deterministic through LOD and pause',()=>{
  const boat=build(),{battery,animateDeck,poseBattery}=boat.userData
  const g=boat.children[0].geometry,{position:p,normal:n}=g.attributes
  const rest=p.array.slice()
  const first=t=>t.ranges[0][0],last=t=>t.ranges[0][1]-1
  const lengths=channels(boat).map(t=>vector(p,first(t)).distanceTo(vector(p,last(t))))
  const cue=battery.map(()=>({yaw:0,pitch:[0,0,0]}))
  cue[0].pitch[1]=.24
  poseBattery(cue)
  const [a,b,c]=battery[0].rifles
  for(const t of [a,c,...battery.slice(1).flatMap(t=>t.rifles)])
    for(let i=first(t)*3;i<(last(t)+1)*3;i++)assert.ok(p.array[i]===rest[i])
  assert.ok(p.getY(last(b))>rest[last(b)*3+1]+3)
  animateDeck(3.75,11,.4,true,0)
  const near=p.array.slice(),revision=p.version
  animateDeck(3.75,11,.4,true,0)
  assert.equal(p.version,revision)
  for(const [i,t] of channels(boat).entries()){
    assert.ok(Math.abs(vector(p,first(t)).distanceTo(vector(p,last(t)))-lengths[i])<1e-4)
    assert.ok(Math.abs(vector(n,last(t)).length()-1)<1e-5)
  }
  animateDeck(12,11,.4,false,0)
  assert.ok(g.drawRange.count>0&&g.drawRange.count<.8*p.count)
  const distant=p.version
  animateDeck(20,11,.4,false,0)
  assert.equal(p.version,distant)
  animateDeck(3.75,11,.4,true,0)
  assert.equal(g.drawRange.count,Infinity)
  assert.deepEqual(p.array,near)
  animateDeck(13,11,.4,true,2)
  const damaged=p.version
  animateDeck(14,11,.4,true,2)
  assert.equal(p.version,damaged)
  assert.deepEqual(batteryPose(0),batteryPose(24))
})

test('Each twin has two recessed muzzles and two channels cut into the roof',()=>{
  const boat=build(),{secondaries}=boat.userData
  assert.equal(secondaries.length,6)
  for(const {pivot,rifles} of secondaries){
    assert.equal(rifles.length,2)
    for(const {pivot:[x,y,z]} of rifles){
      const ray=dx=>new Raycaster(new Vector3(x+dx,y,z-4.6),new Vector3(0,0,1))
        .intersectObject(boat)[0].distance
      assert.ok(Math.abs(ray(.108)-.52)<1e-4)
      assert.ok(Math.abs(ray(.012)-ray(.108)-.32)<1e-4)
      const down=u=>new Raycaster(new Vector3(u,pivot[1]+3.5,pivot[2]-.53),new Vector3(0,-1,0))
        .intersectObject(boat)[0].distance
      assert.ok(Math.abs(down(x)-down(pivot[0])-.2)<1e-4)
    }
  }
})

test('Twins train outboard, point aft at the stern and accept independent elevation cues',()=>{
  const boat=build(),{secondaries,poseBattery,animateDeck}=boat.userData
  const p=boat.children[0].geometry.attributes.position
  const tips=()=>secondaries.flatMap(t=>t.rifles.map(r=>vector(p,r.ranges[0][1]-1)))
  assert.deepEqual(secondaryPose(24),secondaryPose(0))
  animateDeck(0,0,0,true,0)
  const rest=tips()
  for(const [i,{pivot:[x,,z]}] of secondaries.entries()){
    for(const pt of rest.slice(2*i,2*i+2)){
      assert.ok((pt.x-x)*Math.sign(x)>0)
      assert.ok((pt.z-z)*Math.sign(z)>4)
    }
  }
  for(let i=0;i<12;i++){
    const poses=secondaryPose(0)
    poses[Math.floor(i/2)].pitch[i%2]+=.1
    poseBattery(batteryPose(0),poses)
    tips().forEach((tip,j)=>{
      if(i===j)assert.ok(tip.y-rest[j].y>.3)
      else assert.deepEqual(tip,rest[j])
    })
  }
  animateDeck(0,0,0,true,0)
  assert.deepEqual(tips(),rest)
})
