import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {historical} from './historical.js'
import {fleets,vesselFor} from './regions.js'
import {weatherHull} from './weathering.js'
import {krivakPose} from './models/krivak.js'

const ship=vesselFor({region:2},'C06')
const build=()=>weatherHull(historical(ship,1987))
const point=(a,i)=>new Vector3().fromBufferAttribute(a,i)

test('Tern keeps its 1987 patrol slot, hull scale and single draw',()=>{
  assert.equal(ship.name,'Krivak I')
  assert.equal(historical(ship,1944).userData.screen,undefined)
  for(const unit of fleets.flat()){
    if(unit.shape==='escort'&&unit!==ship)assert.equal(historical(unit,1987).userData.screen,undefined)
  }
  const model=build()
  assert.equal(model.children.length,1)
  const [{geometry:g,material}]=model.children
  assert.equal(material.defines.ABYSS_KRIVAK,1)
  assert.equal(g.groups.length,0)
  const {x,z}=g.boundingBox.getSize(new Vector3())
  // Rail section projects just beyond the stem and transom.
  assert.ok(z>=ship.length&&z<ship.length+.12)
  assert.ok(x>=ship.beam&&x<ship.beam+1)
  const {position,normal,color}=g.attributes
  assert.ok(position.count<18000*3)
  for(const attr of [position,normal,color]){
    assert.equal(attr.count,position.count)
    assert.ok(attr.array.every(Number.isFinite))
  }
  for(let i=0;i<normal.count;i++)assert.ok(Math.abs(point(normal,i).length()-1)<1e-5)
})

test('The four rifle bores have measurable depth behind their muzzle rims',()=>{
  const model=build()
  const {battery}=model.userData
  assert.equal(battery.length,2)
  for(const {rifles} of battery){
    assert.equal(rifles.length,2)
    for(const {pivot} of rifles){
      const depth=x=>new Raycaster(new Vector3(...pivot).add(new Vector3(x,0,6)),
        new Vector3(0,0,-1)).intersectObject(model)[0].distance
      assert.ok(Math.abs(depth(.075)-.68)<.001)
      assert.ok(Math.abs(depth(0)-1.02)<.001)
    }
  }
})

test('Screen, houses and barrels pivot from rest, freeze at range and recover on return',()=>{
  const model=build(),{battery,screen,animateDeck,poseBattery}=model.userData
  const g=model.children[0].geometry,p=g.attributes.position,n=g.attributes.normal
  const draw=(time,near=true,loss=0)=>animateDeck(time,13,.2,near,loss)
  const original=p.clone(),time=2.73
  draw(time)
  const first=p.array.slice(),version=p.version
  for(const [j,mount] of battery.concat(screen).entries()){
    const center=new Vector3(...mount.pivot),pose=krivakPose(time)[j]
    for(const [k,part] of [mount,...mount.rifles].entries()){
      const axis=new Vector3(...part.pivot)
      let moved=0
      for(const [a,b] of part.ranges)for(let i=a;i<b;i++){
        const v=point(p,i),u=point(original,i)
        moved=Math.max(moved,u.distanceTo(v))
        if(k)u.sub(axis).applyAxisAngle(new Vector3(1,0,0),pose.pitch[k-1]).add(axis)
        u.sub(center).applyAxisAngle(new Vector3(0,1,0),pose.yaw).add(center)
        assert.ok(v.distanceTo(u)<1e-5)
        assert.ok(Math.abs(point(n,i).length()-1)<1e-5)
      }
      assert.ok(moved>.25)
    }
  }
  draw(time)
  assert.equal(p.version,version)
  draw(5,false)
  assert.ok(g.drawRange.count<.7*p.count)
  for(const part of [screen,...battery,...battery.flatMap(m=>m.rifles)]){
    for(const [,end] of part.ranges)assert.ok(end<=g.drawRange.count)
  }
  const distant=p.version
  draw(6,false)
  assert.equal(p.version,distant)
  draw(time)
  assert.equal(g.drawRange.count,Infinity)
  assert.deepEqual(p.array,first)
  draw(3,true,2)
  const damaged=p.version
  draw(4,true,2)
  assert.equal(p.version,damaged)
  poseBattery(krivakPose(0))
  draw(time)
  assert.deepEqual(p.array,first)
})

test('Signal lamp rims follow their own yokes, park on interruption and replay independently',()=>{
  const a=build(),b=build()
  const {lamps,signalMounts,animateDeck}=a.userData
  const {position,normal}=a.children[0].geometry.attributes
  const rest=b.children[0].geometry.attributes
  const requested=[{yaw:.74,pitch:-.16},{yaw:-.49,pitch:.22}]
  const x=new Vector3(1,0,0),y=new Vector3(0,1,0)
  function check(active){
    for(const [i,{pivot,ranges,rifles:[lamp]}] of signalMounts.entries()){
      const center=new Vector3(...pivot)
      const {yaw,pitch}=active?requested[i]:{yaw:0,pitch:0}
      const direction=new Vector3(0,0,-1).applyAxisAngle(x,pitch).applyAxisAngle(y,yaw)
      assert.ok(lamps[i].direction.distanceTo(direction)<1e-6)
      assert.ok(lamps[i].origin.distanceTo(center.clone().addScaledVector(direction,.4))<1e-6)
      for(const spans of [ranges,lamp.ranges])for(const [start,end] of spans){
        for(let j=start;j<end;j++){
          const p=point(rest.position,j).sub(center),n=point(rest.normal,j)
          for(const v of [p,n])v.applyAxisAngle(x,spans===ranges?0:pitch).applyAxisAngle(y,yaw)
          assert.ok(point(position,j).distanceTo(p.add(center))<1e-5)
          assert.ok(point(normal,j).distanceTo(n)<1e-5)
        }
      }
    }
  }
  check(false)
  animateDeck(1,8,0,true,0,requested)
  check(true)
  const first=position.array.slice(),version=position.version
  animateDeck(1,8,0,true,0,requested)
  assert.equal(position.version,version)
  const offset=signalMounts[0].ranges[0][0]*3
  animateDeck(2,8,0,true,0,requested)
  assert.ok(position.updateRanges.some(r=>r.start===offset))
  position.onUploadCallback()
  animateDeck(3,8,0,true,0,requested)
  assert.ok(!position.updateRanges.some(r=>r.start===offset))
  for(const [near,loss] of [[false,0],[true,1],[true,2]]){
    animateDeck(1,8,0,near,loss,requested)
    check(false)
    animateDeck(1,8,0,true,0,requested)
    check(true)
    assert.deepEqual(position.array,first)
  }
  animateDeck(1,8,0,true,0)
  check(false)
  assert.deepEqual(b.userData.lamps.map(l=>l.yaw),[0,0])
})
