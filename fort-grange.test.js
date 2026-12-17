import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Raycaster,ShaderLib,Vector3} from 'three'
import {historical} from './historical.js'
import {vesselFor} from './regions.js'
import {weatherHull} from './weathering.js'

const ship=vesselFor({region:2},'P7')
const build=()=>weatherHull(historical(ship,1987))
const point=(attr,i)=>new Vector3().fromBufferAttribute(attr,i)

test('Fort Grange keeps her hull dimensions and outward plating in both draw ranges',()=>{
  assert.equal(ship.name,'Fort Grange')
  assert.equal(historical(ship,1944).userData.fortRig,undefined)
  const model=build()
  assert.equal(model.children.length,1)
  const [{geometry:g}]=model.children
  assert.equal(g.groups.length,0)
  assert.ok(g.index.array instanceof Uint16Array)
  assert.equal(g.index.count,g.attributes.position.count)
  assert.equal(new Set(g.index.array).size,g.index.count)
  const {position,normal,color}=g.attributes
  for(const attr of [position,normal,color]){
    assert.equal(attr.count,position.count)
    assert.ok(attr.array.every(Number.isFinite))
  }
  for(let i=0;i<normal.count;i++){
    assert.ok(Math.abs(point(normal,i).length()-1)<1e-5,'normal '+i)
  }
  for(const near of [true,false]){
    model.userData.animateDeck(0,0,0,near,0)
    const {start,count}=g.drawRange
    assert.ok(count/3<=(near?21845:9000))
    assert.equal(count%3,0)
    const bounds=new Box3()
    for(let i=start;i<start+count;i+=3){
      const a=point(position,g.index.getX(i)),b=point(position,g.index.getX(i+1)),c=point(position,g.index.getX(i+2))
      bounds.expandByPoint(a).expandByPoint(b).expandByPoint(c)
      assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>0,'triangle '+i/3)
    }
    const {x,z}=bounds.getSize(new Vector3())
    assert.ok(z>=ship.length&&z<ship.length+.37)
    assert.ok(x>=ship.beam&&x<ship.beam+3)
    assert.ok(bounds.min.y< -7&&bounds.min.y> -9)
    assert.ok(bounds.max.y>38&&bounds.max.y<41)
    for(const side of [-1,1])for(const station of [-24,0,24]){
      const ray=new Raycaster(new Vector3(side*20,-2,station),new Vector3(-side,0,0))
      const [hit]=ray.intersectObject(model)
      assert.ok(hit&&hit.point.x*side>ship.beam*.46)
      assert.ok(hit.face.normal.x*side>.9)
      for(const i of [hit.face.a,hit.face.b,hit.face.c])assert.ok(normal.getX(i)*side>.9)
    }
  }
})

test('Fort Grange carries weathering and live damage through the same material',()=>{
  const model=build(),[{material}]=model.children
  assert.equal(material.defines.ABYSS_FORT,1)
  const shader={...ShaderLib.standard,uniforms:{}}
  material.onBeforeCompile(shader)
  const {yardLoss,yardScars}=shader.uniforms
  const marks=new Float32Array([4,0,-13])
  model.userData.setDamage(2,marks)
  assert.equal(yardLoss.value,2)
  assert.deepEqual(yardScars.value,marks)
  model.userData.setDamage(0)
  assert.equal(yardLoss.value,0)
  assert.deepEqual(yardScars.value,new Float32Array(3))
})

test('The screw, scanner and two suspended hooks rotate about their own axes without moving the hull',()=>{
  const model=build(),{fortRig:rig,animateDeck}=model.userData
  const {position,normal}=model.children[0].geometry.attributes
  assert.equal(rig.filter(p=>p.axis==='x').length,2)
  assert.equal(rig.filter(p=>p.axis==='y').length,1)
  assert.equal(rig.filter(p=>p.axis==='z').length,1)
  const time=1
  const rest=position.clone(),directions=normal.clone()
  animateDeck(time,9,.3,true,0)
  const ranges=rig.map(({start,end})=>({start:3*start,count:3*(end-start)}))
  for(const attr of [position,normal])assert.deepEqual(attr.updateRanges,ranges)
  let last=0
  for(const {start,end,axis,pivot,name} of rig){
    assert.ok(start>=last)
    for(const [attr,original] of [[position,rest],[normal,directions]]){
      assert.deepEqual(attr.array.subarray(last*3,start*3),original.array.subarray(last*3,start*3))
    }
    const center=new Vector3(...pivot)
    const direction=axis==='x'?new Vector3(1,0,0):axis==='y'?new Vector3(0,1,0):new Vector3(0,0,1)
    const turn=axis==='x'?.06:axis==='y'?Math.PI/2:3*Math.PI/4
    let moved=0
    for(let i=start;i<end;i++){
      const before=point(rest,i),after=point(position,i)
      moved=Math.max(moved,before.distanceTo(after))
      before.sub(center).applyAxisAngle(direction,turn).add(center)
      assert.ok(before.distanceTo(after)<1e-5,name)
      assert.ok(point(directions,i).applyAxisAngle(direction,turn).distanceTo(point(normal,i))<1e-5,name)
    }
    assert.ok(moved>.01,name)
    last=end
  }
  assert.deepEqual(position.array.subarray(last*3),rest.array.subarray(last*3))
  assert.deepEqual(normal.array.subarray(last*3),directions.array.subarray(last*3))
})

test('Pausing, range and loss stop uploads and returning restores the eight-second loop',()=>{
  const model=build(),g=model.children[0].geometry
  const {position,normal}=g.attributes
  const pose=()=>[position.array.slice(),normal.array.slice()]
  const versions=()=>[position.version,normal.version]
  const draw=(t,near=true,loss=0)=>model.userData.animateDeck(t,9,.3,near,loss)
  draw(0)
  const start=pose(),full=g.drawRange.count
  draw(1.25)
  const moving=pose(),paused=versions()
  draw(1.25)
  assert.deepEqual(versions(),paused)
  for(const [near,loss] of [[false,0],[true,1],[true,2]]){
    draw(3,near,loss)
    assert.deepEqual(pose(),start)
    if(near)assert.equal(g.drawRange.count,full)
    else assert.ok(g.drawRange.count<full/2)
    const stopped=versions()
    draw(4,near,loss)
    assert.deepEqual(versions(),stopped)
    draw(9.25)
    assert.equal(g.drawRange.count,full)
    assert.deepEqual(pose(),moving)
  }
})

test('Fort Grange waterline measurements for the ocean team hold in both ranges',()=>{
  const model=build()
  // Local metres. Datum before wave displacement and hull pose.
  const at=(x,z)=>{
    const ray=new Raycaster(new Vector3(x,0,z),new Vector3(x?-1:0,0,x?0:-Math.sign(z)))
    return ray.intersectObject(model)[0].point
  }
  for(const near of [false,true]){
    model.userData.animateDeck(0,12,.5,near,0)
    assert.ok(Math.abs(at(0,-100).z+85.69)<.02)
    assert.ok(Math.abs(at(0,100).z-89.09)<.02)
    for(const [z,x] of [[-84,3.38],[-80,6.88],[-70,10.35],[-50,11.95],[0,11.96],[80,10.89],[88,8.87]])
      assert.ok(Math.abs(at(20,z).x-x)<.02)
    assert.deepEqual(model.userData.fortRig.find(p=>p.name==='Screw').pivot,[0,-5.1,85.6])
  }
})

test('Both landing circles face up and the side galleries read from both beams',()=>{
  const model=build()
  const {geometry:g}=model.children[0]
  for(const near of [true,false]){
    model.userData.animateDeck(0,10,0,near,0)
    assert.equal(g.drawRange.start,0)
    for(const [y,z,r] of [[19.86,51.8,5.55],[11.67,80.1,6.55]]){
      for(const side of [-1,1])for(const radius of [r,r*.68]){
        const ray=new Raycaster(new Vector3(side*(radius-.14),30,z+.04),new Vector3(0,-1,0))
        const hit=ray.intersectObject(model)[0]
        assert.ok(Math.abs(hit.point.y-y)<.01)
        assert.ok(hit.face.normal.y>.99)
        assert.ok(g.attributes.color.getX(hit.face.a)>.7)
      }
    }
    for(const s of [-1,1]){
      const aft=new Raycaster(new Vector3(18*s,7.84,69),new Vector3(-s,0,0))
      const [hit]=aft.intersectObject(model)
      assert.ok(hit.point.x*s>11.3&&hit.point.x*s<11.6)
      const bridge=new Raycaster(new Vector3(18*s,7.68,-31.25),new Vector3(-s,0,0))
      assert.ok(bridge.intersectObject(model)[0].point.x*s>11.5)
    }
  }
})

test('Stopping the ship freezes the screw while the scanner keeps turning',()=>{
  const model=build(),{fortRig,animateDeck}=model.userData
  const {position}=model.children[0].geometry.attributes
  function read(name){
    const {start,end}=fortRig.find(p=>p.name===name)
    return position.array.slice(start*3,end*3)
  }
  const screw=read('Screw'),radar=read('BridgeRadar')
  animateDeck(1,0,0,true,0)
  assert.deepEqual(read('Screw'),screw)
  assert.notDeepEqual(read('BridgeRadar'),radar)
  animateDeck(1,7,0,true,0)
  assert.notDeepEqual(read('Screw'),screw)
})
