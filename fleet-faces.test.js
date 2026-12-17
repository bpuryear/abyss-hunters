import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferGeometry,Color,DynamicDrawUsage} from 'three'
import {deckBuffers} from './models/fleet-faces.js'

test('A refit can overshoot or undershoot its allocation without changing any vertex',()=>{
  const a=[.72,-1,3],b=[20,9,.33],c=[-15,12.3,5],d=[0,1,2]
  const blue=0x4e6591,white=0xfffefe
  const positions=new Float32Array([a,b,c,b,d,c,a,b,a].flat())
  const colors=new Float32Array([blue,blue,blue,white,blue,white,white,white,white]
    .flatMap(col=>new Color(col).toArray()))
  for(const estimate of [1,3,7]){
    const deck=deckBuffers(estimate)
    deck.tri(blue,a,b,c)
    deck.vertex(b,white)
    deck.vertex(d,blue)
    deck.vertex(c,white)
    deck.tri(white,a,b,a)
    assert.equal(deck.vertexCount(),9)
    const {position,color,normal}=deck.finish().attributes
    assert.deepEqual(position.array,positions)
    assert.deepEqual(color.array,colors)
    assert.equal(position.usage,DynamicDrawUsage)
    assert.equal(normal.usage,DynamicDrawUsage)
    const reference=new BufferGeometry().setAttribute('position',position)
    reference.computeVertexNormals()
    assert.deepEqual(normal.array,reference.attributes.normal.array)
    position.setX(0,100)
    assert.equal(position.getX(3),b[0])
  }
})
