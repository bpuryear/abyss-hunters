import test from 'node:test'
import assert from 'node:assert/strict'
import {gzipSync,gunzipSync} from 'node:zlib'
import {seatBearings} from './tools/fleet-bearings.mjs'

for(const Index of [Uint16Array,Uint32Array]){
  test('Reduced mount preserves a split axle, seat and full geometry · '+Index.name,()=>{
    const vertices=Index===Uint16Array?21:65536
    // Deliberately separate attribute indices at the shared corner of
    // the two axle faces. Only the first face reaches the trunnion.
    const bytes=Buffer.alloc(vertices*24+21*Index.BYTES_PER_ELEMENT)
    new Float32Array(bytes.buffer,0,3*vertices).set([
      -2,0,0, 2,0,0, 0,0,2,
      0,0,0, .1,0,0, 0,.4,0,
      4,0,0, 4,.3,0, 4,0,1,
      1,2,0, 2,2,0, 2,2,.2,
      2,2,.2, 2,2,.3, 2,2.2,.2,
      0,3,1, .1,3,1, 0,3,1.1,
      0,2,0, 0,2,1, .1,2,1
    ])
    const last=Index===Uint16Array?20:65535
    const index=new Index(bytes.buffer,vertices*24)
    index.set([0,1,2,18,19,last,6,7,8,3,4,5,9,10,11,15,16,17,12,13,14])
    const hull={vertices,triangles:7,distant:2,data:gzipSync(bytes).toString('base64'),
      batteries:[{range:[9,18,vertices],base:[0,0,0],joint:[0,2,0]}]}
    seatBearings(hull)
    const packed=gunzipSync(Buffer.from(hull.data,'base64'))
    const faces=new Index(packed.buffer,packed.byteOffset+24*vertices,21)
    assert.equal(hull.distant,5)
    assert.deepEqual(packed.subarray(0,24*vertices),bytes.subarray(0,24*vertices))
    assert.deepEqual([...faces],[0,1,2,18,19,last,3,4,5,9,10,11,12,13,14,6,7,8,15,16,17])
    const once=structuredClone(hull)
    seatBearings(hull)
    assert.deepEqual(hull,once)
  })
}
