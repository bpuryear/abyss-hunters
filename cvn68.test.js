import assert from 'node:assert/strict'
import test from 'node:test'
import {navalModel} from './models/naval.js'
import hulls from './models/naval.json' with {type:'json'}
import {unpack} from './models/packed.js'
import {BufferAttribute,BufferGeometry,Mesh,MeshBasicMaterial} from 'three'
import {packMesh} from './tools/pack-mesh.mjs'

test('The packer preserves the last triangle on both sides of the 16-bit index boundary',()=>{
  for(const n of [65535,65536,65537]){
    const g=new BufferGeometry()
    for(const name of ['position','normal','color'])
      g.setAttribute(name,new BufferAttribute(new Float32Array(n*3),3))
    const ids=[0,1,n-1]
    g.setIndex(ids)
    const mesh=new Mesh(g,new MeshBasicMaterial())
    const {binary,...header}=packMesh(mesh)
    const buffer=Uint8Array.from(binary).buffer
    const decoded=unpack(header,buffer)
    assert.equal(decoded.index.array.BYTES_PER_ELEMENT,n>65535?4:2)
    assert.deepEqual([...decoded.index.array],ids)
    assert.throws(()=>unpack(header,buffer.slice(0,-1)),/Incomplete hull/)
  }
})

test('CVN-68 preserves every bearing and elevating section in the reduced hull',()=>{
  const {batteries,distant,triangles}=hulls.nimitz
  const root=navalModel({model:'nimitz'})
  const [ship,flag]=root.children
  const {index,attributes:{position:p,normal:n}}=ship.geometry
  assert.equal(index.array.BYTES_PER_ELEMENT,4)
  assert.equal(flag.name,'U.S. ensign')
  assert.ok(distant<triangles*.6)
  assert.deepEqual(batteries.map(b=>b.side),[-1,-1,-1,1,1,1])
  const kept=new Set(index.array.subarray(0,distant*3))
  for(const {range:[a,,c]} of batteries)
    for(let i=a;i<c;i++)assert.ok(kept.has(i),'missing mount vertex '+i)
  const frame=(t,full=true,active=true,loss=0)=>{
    root.userData.detail(full)
    root.userData.animateDeck(t,8,0,active,loss)
    root.userData.animate(t)
  }
  const snapshot=()=>[p.array.slice(),n.array.slice()]
  const rest=snapshot()
  frame(3)
  const moving=snapshot(),cloth=flag.geometry.attributes.position,flight=cloth.array.slice()
  let prev=0
  for(const {range:[a,b,c]} of batteries){
    assert.ok(prev<=a&&a<b&&b<c)
    rest.forEach((v,i)=>{
      assert.deepEqual(v.subarray(3*prev,3*a),moving[i].subarray(3*prev,3*a))
      assert.notDeepEqual(v.subarray(3*a,3*b),moving[i].subarray(3*a,3*b))
      assert.notDeepEqual(v.subarray(3*b,3*c),moving[i].subarray(3*b,3*c))
    })
    assert.ok(rest[0].subarray(3*b,3*c).some((y,i)=>i%3===1&&Math.abs(y-p.array[3*b+i])>.05))
    prev=c
  }
  assert.equal(prev,p.count)
  const versions=[p.version,n.version,cloth.version]
  frame(3)
  assert.deepEqual([p.version,n.version,cloth.version],versions)
  frame(3,false)
  assert.equal(flag.visible,false)
  assert.deepEqual(snapshot(),moving)
  frame(5,false,false)
  assert.deepEqual(snapshot(),rest)
  frame(15)
  assert.deepEqual(snapshot(),moving)
  assert.deepEqual(cloth.array,flight)
  frame(3,true,true,1)
  assert.deepEqual(snapshot(),rest)
  assert.deepEqual(cloth.array,flight)
  frame(12)
  assert.deepEqual(snapshot(),rest)
})
