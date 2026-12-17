import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {historical,patrolContact} from './historical.js'
import {vesselFor} from './regions.js'

const unit=vesselFor({region:0,transit:'transit-flower'},'C05')
const kelda=()=>patrolContact(unit,1943)
const shot=(root,x,z)=>{
  const dir=new Vector3(x?-Math.sign(x):0,0,x?0:-Math.sign(z))
  return new Raycaster(new Vector3(x,0,z),dir).intersectObject(root)[0].point
}

test('The Dithmarschen fit belongs only to the 1943 Atlantic oiler',()=>{
  assert.equal(unit.name,'Dithmarschen class')
  assert.equal(historical(unit,1943).userData.dithmarschenRig.length,12)
  for(const [v,y] of [[unit,1987],[{...unit,name:'test tanker'},1943],
      [{...unit,shape:'cargo'},1943],[vesselFor({region:2},'C05'),1987]]){
    assert.equal(patrolContact(v,y).userData.dithmarschenRig,undefined)
  }
})

test('Kelda keeps the same flared bow, beam and stern stations at both ranges',()=>{
  const root=kelda()
  assert.equal(root.children.length,1)
  const mesh=root.children[0],g=mesh.geometry
  assert.equal(mesh.material.defines.ABYSS_DITHMARSCHEN,1)
  assert.equal(g.groups.length,0)
  assert.ok(g.index.array instanceof Uint16Array)
  assert.ok(g.index.array.every(i=>i<g.attributes.position.count))
  assert.ok(g.attributes.position.array.buffer.byteLength<1500000)
  for(const near of [true,false,true]){
    root.userData.animateDeck(0,10,0,near,0)
    assert.ok(Math.abs(shot(root,0,-100).z+86.16)<.01)
    assert.ok(Math.abs(shot(root,0,100).z-86.374)<.01)
    for(const [z,w] of [[-85,.562],[-70,6.611],[0,10.894],[70,7.718],[85,2.433]]){
      for(const s of [-1,1])assert.ok(Math.abs(shot(root,14*s,z).x-s*w)<.015)
    }
    assert.ok(g.drawRange.count<=(near?26000:11000)*3)
    if(near)assert.equal(g.drawRange.count,g.index.count)
    else assert.ok(g.drawRange.count<g.index.count/2)
  }
})

test('Derrick, three gun shields, six AA mounts and twin screws have separate pivots',()=>{
  const root=kelda(),{animateDeck,dithmarschenRig:rig}=root.userData
  const g=root.children[0].geometry,{position,normal}=g.attributes
  const names=['Derrick','ForeGun']
  for(const side of ['Port','Starboard']){
    for(const suffix of ['Bow','Gun','Light','Flak','Screw'])names.push(side+suffix)
  }
  assert.deepEqual(rig.map(p=>p.name),names.sort())
  const rest=position.array.slice()
  animateDeck(1,11,0,false,0)
  const coarse=g.index.array.subarray(0,g.drawRange.count)
  animateDeck(.77,11,0,true,0)
  const moved=position.array.slice()
  animateDeck(.77,0,0,true,0)
  const slice=(a,p)=>a.subarray(3*p.start,3*p.end)
  let last=0
  for(const p of rig){
    assert.ok(p.start>=last&&p.end>p.start&&p.end<=position.count,p.name)
    assert.ok(coarse.some(i=>i>=p.start&&i<p.end),p.name)
    assert.notDeepEqual(slice(rest,p),slice(moved,p),p.name)
    assert.deepEqual(slice(position.array,p),slice(p.axis==='z'?rest:moved,p),p.name)
    last=p.end
  }
  const screws=rig.filter(p=>p.axis==='z')
  assert.equal(screws.length,2)
  assert.equal(screws[0].amplitude,-screws[1].amplitude)
  for(const [near,loss] of [[true,1],[true,2],[false,0]]){
    animateDeck(2,11,0,near,loss)
    assert.deepEqual(position.array,rest)
    const version=position.version
    animateDeck(3,11,0,near,loss)
    assert.equal(position.version,version)
    animateDeck(.77,11,0,true,0)
    assert.deepEqual(position.array,moved)
    for(const a of [position,normal])assert.equal(a.updateRanges.length,12)
  }
})
