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
