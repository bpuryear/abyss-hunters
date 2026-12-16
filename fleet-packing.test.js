import test from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {BufferGeometry,Float32BufferAttribute,Mesh} from 'three'
import {packFleetMesh} from './tools/pack-fleet.mjs'
import {packMesh} from './tools/pack-mesh.mjs'
import {decode,unpack} from './models/packed.js'

test('index jumps wrap backwards and leave unmarked geometry unchanged',()=>{
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute([0,0,0, 1,0,0, 0,1,0, 1,1,0],3))
  g.setAttribute('color',new Float32BufferAttribute(Array(12).fill(.35),3))
  g.setIndex([3,2,1, 1,2,0])
  g.computeVertexNormals()
  const mesh=new Mesh(g)
  const raw=packMesh(mesh)
  const packed=packFleetMesh(mesh)
  const bytes=Uint8Array.from(gunzipSync(decode(packed.data))).buffer
  assert.deepEqual([...new Uint16Array(bytes,packed.vertices*24)],[3,65535,65535,0,1,65534])
  for(const decoded of [unpack(packed,bytes),unpack(raw,Uint8Array.from(raw.binary).buffer)]){
    assert.deepEqual([...decoded.index.array],[...g.index.array])
    assert.ok(Buffer.from(decoded.index.array.buffer).equals(raw.binary))
    decoded.dispose()
  }
  mesh.material.dispose()
  g.dispose()
})

test('the exporter preserves every attribute and index on an odd vertex grid',()=>{
  const g=new BufferGeometry(),xyz=[],faces=[]
  const width=43
  for(let y=0;y<width;y++)for(let x=0;x<width;x++){
    const i=y*width+x
    xyz.push((x-20)/13,(y-20)/7,(x+y)%3)
    if(x&&y)faces.push(i,i-width,i-1, i-1,i-width,i-width-1)
  }
  g.setAttribute('position',new Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new Float32BufferAttribute(xyz.map(x=>.5+x/10),3))
  g.setIndex(faces)
  g.computeVertexNormals()
  const mesh=new Mesh(g)
  const raw=packMesh(mesh),packed=packFleetMesh(mesh)
  assert.equal(packed.axisTable,true)
  const restored=unpack(packed,Uint8Array.from(gunzipSync(decode(packed.data))).buffer)
  assert.ok(Buffer.from(restored.index.array.buffer).equals(raw.binary))
  restored.dispose()
  mesh.material.dispose()
  g.dispose()
})

// A hand-built three-vertex mesh independently pins the stream format.
// A jump of 65535 returns from table entry 1 to entry 0.
function fixture(){
  const axis=[2,0, 0,255, 0,255, 0,127, 128,127, 0,0,1,0,255,255]
  const constant=[1,0, 1,0,0,0, 0,0,0,0,0,0]
  return Uint8Array.from([...axis,...constant,...constant,...Array(36).fill(0),0,0,2,0,255,255])
}
const marked={vertices:3,triangles:1,indexDelta:true,axisTable:true}

test('table lookups retain negative zero, subnormals and the largest finite float',()=>{
  const mesh=unpack(marked,fixture().buffer)
  assert.deepEqual([...new Uint32Array(mesh.attributes.position.array.buffer,0,9)],
    [0x80000000,1,1,0x7f7fffff,1,1,0x80000000,1,1])
  assert.deepEqual([...mesh.index.array],[0,2,1])
  mesh.dispose()
})

test('bad position streams cannot read through the normal, colour or index data',()=>{
  const bytes=fixture()
  assert.throws(()=>unpack({...marked,axisTable:2},bytes.buffer),/Unknown position encoding/)
  for(const n of [1,2,10,40])assert.throws(()=>unpack(marked,bytes.slice(0,-n).buffer),/Incomplete|Invalid/)
  assert.throws(()=>unpack(marked,Uint8Array.from([...bytes,0,0]).buffer),/Incomplete/)
  for(const [offset,value] of [[0,0],[0,4],[10,2],[16,9],[28,8]]){
    const broken=bytes.slice()
    broken[offset]=value
    assert.throws(()=>unpack(marked,broken.buffer),/Invalid/)
  }
})
