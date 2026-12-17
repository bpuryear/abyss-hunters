import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {historical} from './historical.js'
import {fleets,vesselFor} from './regions.js'
import {batteryPose,secondaryPose,guardPose} from './models/iowa-motion.js'
import {weatherHull} from './weathering.js'
import {indexDeck} from './models/iowa-index.js'
import {deckBuffers} from './models/fleet-faces.js'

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
  assert.ok(g.index.array instanceof Uint16Array)
  assert.ok(g.index.count<=29500*3)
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
  assert.ok(g.drawRange.count>0&&g.drawRange.count<.8*g.index.count)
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

test('Four close-in positions keep the radar on the housing as each cluster elevates',()=>{
  const boat=build(),{guards,poseBattery,animateDeck}=boat.userData
  const g=boat.children[0].geometry,p=g.attributes.position
  assert.deepEqual(guardPose(24),guardPose(0))
  assert.equal(guards.length,4)
  assert.deepEqual(guards.map(t=>t.pivot.map(Math.round)),
    [[-7,22,-21],[-7,22,11],[7,22,-21],[7,22,11]])
  const cue=angles=>poseBattery(batteryPose(0),secondaryPose(0),angles)
  const tips=()=>guards.map(t=>vector(p,t.rifles[0].ranges.at(-1)[1]-1))
  for(const t of guards)assert.equal(t.rifles.length,1)
  for(let i=0;i<guards.length;i++){
    const angles=guardPose(0)
    cue(angles)
    const before=p.array.slice(),original=tips()
    angles[i].pitch[0]+=.1
    cue(angles)
    for(const [j,pt] of tips().entries()){
      if(i===j)assert.ok(pt.y>original[j].y+.15)
      else assert.deepEqual(pt,original[j])
    }
    for(const t of guards)for(const [a,b] of t.ranges)
      assert.deepEqual(p.array.subarray(3*a,3*b),before.subarray(3*a,3*b))
  }
  animateDeck(4,12,0,true,0)
  const moving=p.array.slice()
  animateDeck(5,12,0,false,0)
  const end=g.drawRange.count
  assert.ok(end<=19000*3)
  const visible=new Set(g.index.array.subarray(0,end))
  for(const t of guards)for(const part of [t,...t.rifles]){
    const [core,detail]=part.ranges
    for(let i=core[0];i<core[1];i++)assert(visible.has(i))
    for(let i=detail[0];i<detail[1];i++)assert(!visible.has(i))
  }
  animateDeck(4,12,0,true,0)
  assert.deepEqual(p.array,moving)
})

test('Iowa close-in sweeps stay outboard and repeat without drift',()=>{
  const boat=build(),{guards,animateDeck}=boat.userData
  const g=boat.children[0].geometry,p=g.attributes.position
  const rest=guards.map(t=>vector(p,t.rifles[0].ranges[0][1]-1))
  for(let frame=0;frame<=24*24;frame++){
    animateDeck(frame/24,10,.5,true,0)
    for(const [i,t] of guards.entries()){
      const r=t.rifles[0],tip=vector(p,r.ranges[0][1]-1)
      const [x,y,z]=t.pivot
      assert.ok((tip.x-x)*Math.sign(x)>1.65)
      assert.ok(tip.y>y+1.74)
      const pivot=new Vector3(...r.pivot)
      const yaw=guardPose(frame/24)[i].yaw
      const base=new Vector3(x,y,z)
      pivot.sub(base).applyAxisAngle(new Vector3(0,1,0),yaw).add(base)
      assert.ok(Math.abs(tip.distanceTo(pivot)-rest[i].distanceTo(new Vector3(...r.pivot)))<1e-5)
    }
  }
})

test('Indexing preserves seam colors, normals, moving boundaries and the cloth strip',()=>{
  const b=deckBuffers(8)
  const a=[0,0,0],c=[1,1,0],d=[0,1,0]
  for(const tint of [0xddddee,0x445577,0x445577,0x445577]){
    b.tri(tint,a,[1,0,0],c)
    b.tri(tint,a,c,d)
  }
  const g=b.finish(),reference=g.clone()
  const house={ranges:[[12,18]],rifles:[]}
  indexDeck(g,[house],18)
  assert.deepEqual(house.ranges,[[8,12]])
  assert.equal(g.attributes.position.count,18)
  const flat=g.toNonIndexed()
  for(const key of ['position','normal','color'])
    assert.ok(flat.attributes[key].array.every((v,i)=>v===reference.attributes[key].array[i]),key)
})

test('Iowa keeps eight closed boxes and four covered racks on both sides through LOD',()=>{
  const boat=build()
  const g=boat.children[0].geometry,p=g.attributes.position
  const down=(x,z)=>new Raycaster(new Vector3(x,25,z),new Vector3(0,-1,0))
    .intersectObject(boat)[0]?.point.y
  for(const near of [true,false]){
    boat.userData.animateDeck(1,12,.4,near,0)
    // Dirty ranges include all 38 moving parts and the flag. Static
    // galleries must leave the upload below the previous 537,024 bytes.
    const bytes=[p,g.attributes.normal].flatMap(a=>a.updateRanges).reduce((n,r)=>n+4*r.count,0)
    assert.ok(bytes<537024)
    for(const s of [-1,1]){
      // Sample each lid at both ends. The forward pair lies athwartships,
      // while the pair behind the second stack narrows towards the stern.
      for(const end of [-2,2]){
        for(const z of [1.5,5.48])
          assert.ok(Math.abs(down(s*(8.03+end),z)-(near?21.15:21.11))<.001)
        for(const z of [32.97,39.04])
          assert.ok(Math.abs(down(s*(8.89-.53*end),z+.85*end)-(near?20.7:20.66))<.001)
      }
      // One ray normal to the center of each recessed red cover. Only
      // the canister in the expected row and column can intercept it.
      for(const z of [17.7,21.5])for(const u of [-.48,.48])for(const h of [-.43,.43]){
        const along=.5*h-Math.sqrt(.75)*2.24
        const target=new Vector3(s*8.22+Math.cos(1.05)*u-s*Math.sin(1.05)*along,
          19.02+2.14+Math.sqrt(.75)*h+1.12,z+s*Math.sin(1.05)*u+Math.cos(1.05)*along)
        const outward=new Vector3(s*Math.sin(1.05)*Math.sqrt(.75),.5,-Math.cos(1.05)*Math.sqrt(.75))
        const ray=new Raycaster(target.clone().add(outward),outward.negate())
        const hit=ray.intersectObject(boat)[0]
        assert.ok(hit && hit.point.distanceTo(target)<1e-4)
        assert.ok(hit.face.normal.dot(ray.ray.direction)<-.999)
      }
    }
  }
})

test('Normal tolerance removes panel noise but preserves distinct corners',()=>{
  const b=deckBuffers(2)
  b.tri(0x234567,[0,0,0],[1,0,0],[1,1,0])
  b.tri(0x234567,[0,0,0],[1,1,0],[0,1,0])
  const g=b.finish(),n=g.attributes.normal
  n.setX(3,1e-6)
  n.setX(4,1e-3)
  indexDeck(g,[],6)
  assert.equal(g.index.getX(0),g.index.getX(3))
  assert.notEqual(g.index.getX(2),g.index.getX(4))
})
