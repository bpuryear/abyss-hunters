import test from 'node:test'
import assert from 'node:assert/strict'
import {historical} from './historical.js'
import {weatherHull} from './weathering.js'
import {fleets,vesselFor} from './regions.js'
import {Box3,Color,Raycaster,Vector3} from 'three'

const units=['C04','P9','C05','P7'].map(id=>vesselFor({region:2},id))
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
    assert.ok(Math.abs(Math.abs(x)-unit.beam*(sub?.675:.5))<.05)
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

function sample(model,origin,direction){
  const [hit]=new Raycaster(new Vector3(...origin),new Vector3(...direction)).intersectObject(model)
  assert.ok(hit,'missing exterior from '+origin)
  const paint=new Color().fromBufferAttribute(hit.object.geometry.attributes.color,hit.face.a)
  return {point:hit.point,color:paint.getHex()}
}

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

test('Victor III fairing projects beyond both ends of the upper rudder at both distances',()=>{
  const unit=units[0],root=historical(unit,1987),L=unit.length,axis=.85*unit.beam
  for(const ppm of [3,1]){
    root.userData.setHullDetail(ppm)
    const crown=sample(root,[.1,15,.407*L],[0,-1,0]).point.y
    assert.ok(crown>axis+1.15,'rounded crown at '+ppm+' px/m')
    const cap=sample(root,[.06,axis+.08,L/2],[0,0,-1])
    assert.ok(Math.abs(cap.point.z-.477*L)<.001,'closed aft face at '+ppm+' px/m')
    sample(root,[9,7,.425*L],[-1,0,0]) // Rudder supports the middle.
    for(const z of [.39*L,.465*L]){
      sample(root,[9,axis,z],[-1,0,0])
      const below=new Raycaster(new Vector3(9,7,z),new Vector3(-1,0,0))
      assert.equal(below.intersectObject(root).length,0,'blocked overhang at '+z+' and '+ppm+' px/m')
    }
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
      const fairing=unit.name==='Victor III'&&a.z>.37*unit.length&&a.y>7
      const axis=fairing?.85*unit.beam:0
      assert.ok(face.x*a.x+face.y*(a.y-axis)>0,'inward hull winding at '+i)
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

test('Petrel carries a separate screw under the stern at both hull detail levels',()=>{
  const root=historical(units[0],1987),hull=root.children[0],screw=root.getObjectByName('Screw')
  assert.equal(screw.parent,hull)
  assert.equal(screw.position.x,0)
  assert.equal(screw.position.y,0)
  weatherHull(root)
  const {position,normal,color}=screw.geometry.attributes
  assert.ok(position.count/3<1000)
  assert.equal(screw.geometry.index,null)
  for(const attr of [position,normal,color])assert.ok(attr.array.every(Number.isFinite))
  const at=i=>new Vector3().fromBufferAttribute(position,i)
  for(let i=0;i<position.count;i+=3){
    const a=at(i),face=at(i+1).sub(a).cross(at(i+2).sub(a))
    for(let j=i;j<i+3;j++){
      assert.ok(face.dot(new Vector3().fromBufferAttribute(normal,j))>0,'winding at '+j)
      const {x,y,z}=at(j)
      assert.ok(Math.hypot(x,y)<=3.27)
      assert.ok(z+screw.position.z>50&&z+screw.position.z<units[0].length/2+.05)
    }
  }
  for(const ppm of [1,3]){
    root.userData.setHullDetail(ppm)
    assert.equal(root.getObjectByName('Screw'),screw)
  }
  let disposed=0
  for(const part of [screw.geometry,screw.material])part.addEventListener('dispose',()=>disposed++)
  hull.geometry.dispose()
  assert.equal(disposed,2)
  assert.equal(historical(units[1],1987).getObjectByName('Screw'),undefined)
  assert.equal(historical(units[0],1987,false,true).getObjectByName('Screw'),undefined)
})

test('Petrel screw follows visual time, speed and loss while keeping phase through zoom',()=>{
  const root=historical(units[0],1987),screw=root.getObjectByName('Screw')
  const {spinScrew,resetScrew}=root.userData
  function check(t,speed,loss,ppm,turns,visible=true){
    spinScrew(t,speed,loss,ppm)
    assert.ok(Math.abs(screw.rotation.z-turns*2*Math.PI)<1e-8)
    assert.equal(screw.visible,visible)
  }
  check(10,9,0,3,0)
  check(10.5,9,0,3,.25)
  check(10.5,18,0,.6,.25)
  check(11,0,0,.5,.25,false)
  check(12,9,1,.6,.475,false)
  check(13,9,2,.8,.475)
  check(13.25,-9,0,3,.35)
  resetScrew()
  check(0,9,0,3,0)
})
