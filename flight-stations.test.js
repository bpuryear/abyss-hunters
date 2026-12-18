import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {historical} from './historical.js'
import {vesselFor} from './regions.js'
import {weatherHull} from './weathering.js'

const build=()=>weatherHull(historical(vesselFor({region:2},'P5'),1987))
const draw=(model,near)=>model.userData.animateDeck(1.37,13,.2,near,0)
const geometry=model=>model.children[0].geometry

// Resolve the actual vertices submitted by a single Three draw.
function submitted(g){
  const {start,count}=g.drawRange
  const end=Math.min(start+count,g.index?.count??g.attributes.position.count)
  assert.equal(g.groups.length,0)
  assert.equal((end-start)%3,0)
  if(g.index)return new Uint32Array(g.index.array.subarray(start,end))
  return new Uint32Array(end-start).map((_,i)=>start+i)
}

test('Each Invincible vacancy removes only its own triangles across detail and parking changes',()=>{
  const reference=build(),model=build(),g=geometry(model)
  const {craft,setParked}=model.userData
  const owner=new Uint8Array(g.attributes.position.count)
  for(const [bit,{ranges,contacts}] of craft.entries()){
    for(const [a,b] of [...ranges,...contacts])owner.fill(1<<bit,a,b)
  }
  const views=[]
  const check=(mask,near)=>{
    draw(reference,near)
    assert.equal(geometry(reference).index,null)
    const expected=views[mask+(near?8:0)]??=submitted(geometry(reference)).filter(i=>!(owner[i]&mask))
    assert.equal(model.children.length,1)
    assert.equal(geometry(model),g)
    assert.equal(g.index===null,mask===0)
    assert.deepEqual(submitted(g),expected,'vacancy mask '+mask+', near '+near)
    if(!mask){
      assert.deepEqual(g.drawRange,geometry(reference).drawRange)
      for(const key of ['position','color','normal']){
        assert.deepEqual(g.attributes[key].array,geometry(reference).attributes[key].array)
      }
    }
  }
  // Hide before the first animation, then change stations at a fixed clock.
  setParked('Rescue',false)
  draw(model,true)
  check(1,true)
  for(const near of [true,false]){
    draw(model,near)
    for(let mask=0;mask<8;mask++){
      craft.forEach(({name},bit)=>setParked(name,!(mask&(1<<bit))))
      check(mask,near)
      for(const [bit,{name}] of craft.entries()){
        const flag=1<<bit
        setParked(name,!!(mask&flag))
        check(mask^flag,near)
        const index=g.index,version=index?.version
        setParked(name,!!(mask&flag))
        draw(model,near)
        assert.equal(g.index,index)
        assert.equal(index?.version,version)
        setParked(name,!(mask&flag))
      }
      draw(model,!near)
      check(mask,!near)
      draw(model,near)
      check(mask,near)
    }
  }
  for(const {name} of craft)setParked(name,true)
  check(0,false)
  draw(model,true)
  check(0,true)
})

test('Detached craft match every parked face at both detail levels and move independently',()=>{
  const model=build(),g=geometry(model)
  const {craft,deckPiece,setParked}=model.userData
  draw(model,false)
  const cut=g.drawRange.count
  for(const {name,pivot,yaw,ranges,contacts} of craft){
    assert.ok(contacts.length>0,name)
    for(const [a,b] of contacts){
      assert.ok(a<b && ranges.every(([start,end])=>end<=a || start>=b),name)
    }
    assert.equal(yaw,name==='Harrier'?-.03:0)
    const parked=deckPiece(name)
    setParked(name,false)
    const piece=deckPiece(name)
    assert.ok(piece.isMesh && piece.material.vertexColors)
    assert.equal(piece.parent,null)
    assert.deepEqual(piece.position.toArray(),pivot)
    assert.deepEqual(piece.quaternion.toArray(),[0,0,0,1])
    piece.updateMatrix()
    parked.rotation.y=1
    parked.position.y+=10
    const copy=piece.geometry
    assert.equal(copy.attributes.position.count,ranges.reduce((n,[a,b])=>n+b-a,0),name)
    for(const key of ['position','normal','color']){
      const buffer=copy.attributes[key].array.buffer
      assert.notEqual(buffer,g.attributes[key].array.buffer)
      assert.notEqual(buffer,parked.geometry.attributes[key].array.buffer)
    }
    for(const near of [true,false,true]){
      piece.userData.detail(near)
      parked.userData.detail(!near)
      const ids=submitted(copy)
      let j=0
      for(const [a,b] of ranges)for(let i=a;i<(near?b:Math.min(cut,b));i++){
        const id=ids[j++]
        const local=key=>new Vector3().fromBufferAttribute(copy.attributes[key],id)
        const source=key=>new Vector3().fromBufferAttribute(g.attributes[key],i)
        assert.ok(local('position').applyMatrix4(piece.matrix).distanceTo(source('position'))<1e-5,name)
        assert.ok(Math.abs(local('normal').length()-1)<1e-5)
        assert.ok(local('normal').distanceTo(source('normal'))<1e-5)
        assert.ok(local('color').equals(source('color')))
      }
      assert.equal(ids.length,j,name)
    }
    setParked(name,true)
  }
})

test('Rescue blades unfold at their hinges and both rotors seek rigidly with their normals',()=>{
  const {craft,deckPiece}=build().userData
  const {ranges,rotors}=craft.find(c=>c.name==='Rescue')
  assert.equal(rotors.filter(r=>r.kind==='blade').length,4)
  assert.ok(rotors.some(r=>r.kind==='tail'))
  const piece=deckPiece('Rescue'),rest=deckPiece('Rescue').geometry.attributes
  const {position,normal}=piece.geometry.attributes
  const {poseRotors,detail}=piece.userData
  const x=new Vector3(1,0,0),y=new Vector3(0,1,0)
  function check(open,phase){
    poseRotors(open,phase)
    let j=0
    for(const [a,b] of ranges)for(let i=a;i<b;i++,j++){
      const r=rotors.find(r=>r.start<=i&&i<r.end)
      const p=new Vector3().fromBufferAttribute(rest.position,j)
      const n=new Vector3().fromBufferAttribute(rest.normal,j)
      function rotate(axis,angle,center){
        p.sub(center).applyAxisAngle(axis,angle).add(center)
        n.applyAxisAngle(axis,angle)
      }
      if(r?.kind==='tail'){
        rotate(x,phase*4,new Vector3(0,r.y,r.z))
      }else if(r){
        if(r.kind==='blade')rotate(y,open*r.angle,new Vector3(r.x,r.y,r.z))
        rotate(y,phase,new Vector3())
      }
      assert.ok(p.distanceTo(new Vector3().fromBufferAttribute(position,j))<1e-5,'position '+i)
      assert.ok(n.distanceTo(new Vector3().fromBufferAttribute(normal,j))<1e-5,'normal '+i)
    }
  }
  check(.42,.61)
  const first=[position.array.slice(),normal.array.slice()]
  const versions=[position.version,normal.version]
  poseRotors(.42,.61)
  assert.deepEqual([position.version,normal.version],versions)
  detail(false)
  check(1,7.9)
  detail(true)
  check(.42,.61)
  assert.deepEqual([position.array,normal.array],first)
  check(0,0)
  assert.deepEqual(position.array,rest.position.array)
  assert.ok(normal.array.every((v,i)=>v===rest.normal.array[i]))
})

test('Vacancy index belongs to one hull and is released even if re-parked before disposal',()=>{
  const a=build(),b=build(),g=geometry(a)
  const released=[]
  g.addEventListener('dispose',()=>released.push(g.index))
  a.userData.setParked('Harrier',false)
  const index=g.index
  assert.equal(geometry(b).index,null)
  a.userData.setParked('Harrier',true)
  assert.equal(g.index,null)
  g.dispose()
  assert.deepEqual(released,[index])
  assert.equal(g.index,null)
  a.userData.setParked('Tractor',false)
  b.userData.setParked('Tractor',false)
  assert.equal(g.index,index)
  assert.notEqual(geometry(b).index,index)
  assert.deepEqual(submitted(geometry(b)),submitted(g))
  assert.throws(()=>a.userData.deckPiece('Unknown'),RangeError)
})
