import test from 'node:test'
import assert from 'node:assert/strict'
import {historical} from './historical.js'
import {weatherHull} from './weathering.js'
import {fleets,vesselFor} from './regions.js'
import {Box3,Color,Raycaster,Vector3} from 'three'
import {berth,eyes} from './models/kestrel.js'
import {launch,tender} from './models/atlantic-studio.js'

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
  assert.ok(position.count/3<(sub?3600:11000))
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

function sample(model,origin,direction){
  const [hit]=new Raycaster(new Vector3(...origin),new Vector3(...direction)).intersectObject(model)
  assert.ok(hit,'missing exterior from '+origin)
  const paint=new Color().fromBufferAttribute(hit.object.geometry.attributes.color,hit.face.a)
  return {point:hit.point,color:paint.getHex()}
}

test('Kestrel has a raked stem, three glazed faces and a clear central well',()=>{
  const model=historical(launch,1987)
  assert.equal(model.children.length,1)
  const g=model.children[0].geometry
  assert.ok(g.attributes.position.count/3<2100)
  for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite))
  const {min,max}=new Box3().setFromObject(model)
  assert.ok(min.distanceTo(new Vector3(-launch.beam/2,-.85,-launch.length/2))<.001)
  assert.ok(max.distanceTo(new Vector3(launch.beam/2,3.68,launch.length/2))<.001)
  const stem=sample(model,[0,0,-9],[0,0,1])
  assert.ok(stem.point.z>min.z+.5&&stem.point.z<min.z+.7)
  assert.equal(sample(model,[0,2.66,-9],[0,0,1]).color,0x19455b)
  for(const side of [-1,1])
    assert.equal(sample(model,[5*side,2.67,-.59],[-side,0,0]).color,0x19455b)
  for(const z of [1.6,2,3.2,4.1])
    assert.ok(Math.abs(sample(model,[0,5,z],[0,-1,0]).point.y-1.08)<.001)
  assert.ok(!fleets.flat().some(u=>u.name===launch.name||u.studio))
})

test('the hanging launch retains both pairs of falls and seats above the gallery at both ranges',()=>{
  const ship=historical(tender,1987),boat=historical(launch,1987)
  const x=berth.x,y=tender.beam*.33+berth.y
  const {min,max}=new Box3().setFromObject(boat)
  assert.ok(x+max.x< -9.745-.3,'launch touches the davit posts')
  assert.ok(y+min.y>tender.beam*.33+.82,'launch clips the tender rail')
  for(const ppm of [1,3]){
    ship.userData.flyPennant(0,0,0,ppm)
    assert.ok(Math.abs(new Box3().setFromObject(ship).min.x-(x+min.x))<.001)
    for(const [station] of eyes){
      const z=station+berth.z
      const seat=y+sample(boat,[0,5,station],[0,-1,0]).point.y
      assert.equal(sample(ship,[x-.4,seat+.04,z],[1,0,0]).color,0xaa6127)
      for(const side of [-1,1]){
        for(const h of [seat+.3,seat+2,18.15]){
          const fall=sample(ship,[x-.4,h,z+side*.1],[1,0,0])
          assert.equal(fall.color,0x212d32)
          assert.ok(Math.abs(fall.point.x-x+.023)<.001)
        }
      }
    }
  }
})

for(const unit of units.slice(0,2))test(unit.name+' has a rounded bow, recessed glazing and an open bridge',()=>{
  const root=historical(unit,1987)
  const swept=unit.name==='Victor III',L=unit.length
  // Across the first half metre the old straight nose reached only
  // 0.58 m on Oberon. Sample under the trim on the centreline of the beam.
  const half=sample(root,[9,0,-L/2+.5],[-1,0,0]).point.x
  const quarter=sample(root,[9,0,-L/2+.25],[-1,0,0]).point.x
  assert.ok(half>(swept?2:.8)&&quarter>half*.65)
  const floor=swept?10.8:11.17
  const z=L*(swept?-.166:-.107)
  const fromAbove=x=>sample(root,[x,18,z],[0,-1,0]).point.y
  assert.ok(Math.abs(fromAbove(0)-floor)<.06)
  for(const sign of [-1,1]){
    assert.ok(fromAbove(sign*(swept?.68:1.08))>floor+.75)
    const h=swept?10.05:10.3
    const pane=sample(root,[8*sign,h,L*(swept?-.174:-.117)],[-sign,0,0])
    assert.equal(pane.color,0x10222b)
    assert.ok(Math.abs(pane.point.x)<(swept?1.61:1.48))
  }
})

for(const unit of units.slice(0,2))test(unit.name+' switches hull detail by draw range alone',()=>{
  const root=historical(unit,1987),mesh=root.children[0],g=mesh.geometry
  const {position,normal}=g.attributes,full=position.count
  assert.deepEqual(g.drawRange,{start:0,count:full})
  assert.ok(g.index.array.subarray(0,full).every((v,i)=>v===i))
  const buffers=Object.entries({...g.attributes,index:g.index}).map(([key,a])=>
    ({key,a,array:a.array,version:a.version,copy:a.array.slice()}))

  function checkRange(){
    const {start,count}=g.drawRange,box=new Box3()
    assert.equal(count%3,0)
    let smooth=0
    for(let i=start;i<start+count;i+=3){
      const ids=[i,i+1,i+2].map(j=>g.index.getX(j))
      assert.ok(ids.every(id=>Number.isInteger(id)&&id>=0&&id<full))
      const [a,b,c]=ids.map(id=>new Vector3().fromBufferAttribute(position,id))
      box.expandByPoint(a).expandByPoint(b).expandByPoint(c)
      const face=b.sub(a).cross(c.sub(a))
      assert.ok(face.lengthSq()>0,'degenerate triangle at '+i)
      const [u,v,w]=ids.map(id=>new Vector3().fromBufferAttribute(normal,id))
      if(u.equals(v)&&u.equals(w))continue
      smooth++
      assert.ok(face.x*a.x+face.y*a.y>0,'inward hull winding at '+i)
      assert.ok([u,v,w].every(n=>face.dot(n)>0),'inverted hull normal at '+i)
    }
    assert.ok(smooth>0)
    return box
  }

  const close=checkRange()
  for(const ppm of [1,3]){
    root.userData.setHullDetail(ppm)
    assert.equal(root.children.length,1)
    assert.equal(root.children[0],mesh)
    assert.equal(mesh.geometry,g)
    for(const {key,a,array,version,copy} of buffers){
      assert.equal(key==='index'?g.index:g.attributes[key],a)
      assert.equal(a.array,array)
      assert.equal(a.version,version)
      assert.deepEqual(a.array,copy)
    }
    if(ppm===1){
      assert.deepEqual(g.drawRange,{start:full,count:g.index.count-full})
      assert.ok(g.drawRange.count<full*.7)
      assert.ok(checkRange().equals(close))
    }else assert.deepEqual(g.drawRange,{start:0,count:full})
  }
})

test('Atlantic hull detail stays specific to the two 1987 exteriors',()=>{
  for(const unit of units.slice(0,2))assert.equal(historical(unit,1944).userData.setHullDetail,undefined)
  const trafalgar=fleets.flat().find(u=>u.name==='Trafalgar')
  assert.equal(historical(trafalgar,1987).userData.setHullDetail,undefined)
})
