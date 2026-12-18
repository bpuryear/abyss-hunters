import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferGeometry,Float32BufferAttribute,Int16BufferAttribute,Object3D} from 'three'
import {deckBatteries} from './models/deck-batteries.js'

function deck(){
  const root=new Object3D(),geometry=new BufferGeometry()
  // Hull, moving house and barrel, stationary house and barrel, lift.
  const position=new Float32BufferAttribute(Array(6).fill([0,0,2]).flat(),3)
  const normal=new Int16BufferAttribute(Array(6).fill([0,0,32767]).flat(),3,true)
  geometry.setAttribute('position',position)
  geometry.setAttribute('normal',normal)
  const pivot={base:[0,0,0],joint:[0,0,0]}
  deckBatteries(root,geometry,[
    {...pivot,range:[1,2,3],keys:[[0,0,0],[1,90,0],[2,90,90],[5,90,90],[12,0,0]]},
    {...pivot,range:[3,4,5],keys:[[0,0,0],[12,0,0]]}
  ],[],{range:[5,6],keys:[[0,0],[2,0],[3,-4],[5,-4],[12,0]]})

  // Mirror a renderer that has already uploaded the rest pose.
  const attrs=[position,normal],buffers=attrs.map(attr=>attr.array.slice())
  const versions=()=>attrs.map(attr=>attr.version)
  let uploaded=versions()
  function draw(){
    attrs.forEach((attr,i)=>{
      if(attr.version!==uploaded[i]){
        assert.ok(attr.updateRanges.length,'avoid a full buffer upload')
        for(const {start,count} of attr.updateRanges){
          buffers[i].set(attr.array.subarray(start,start+count),start)
        }
        attr.clearUpdateRanges()
        attr.onUploadCallback()
      }
      assert.deepEqual(buffers[i],attr.array)
    })
    uploaded=versions()
  }
  const tick=(time,near=true)=>root.userData.animateDeck(time,1,0,near,0)
  return {position,normal,tick,versions,draw}
}

test('pitch skips the house and lift travel leaves normals alone',()=>{
  const {position,normal,tick,versions,draw}=deck()
  tick(1)
  draw()
  tick(2)
  for(const attr of [position,normal]){
    assert.ok(attr.updateRanges.every(({start,count})=>start>=6&&start+count<=9))
  }
  assert.equal(position.getY(2),-2)
  assert.equal(normal.getY(2),-1)
  draw()
  const before=normal.version
  tick(3)
  assert.equal(normal.version,before)
  assert.deepEqual(normal.updateRanges,[])
  assert.ok(position.updateRanges.every(({start})=>start>=15))
  assert.equal(position.getY(5),-4)
  draw()
  const dwell=versions()
  tick(4)
  assert.deepEqual(versions(),dwell)
  draw()
})

test('undrawn yaw, pitch and lift changes survive pause and a culled reset',()=>{
  const {position,normal,tick,versions,draw}=deck()
  const rest=[position.array.slice(),normal.array.slice()]
  tick(1)
  tick(2)
  tick(3)
  const paused=versions()
  tick(3)
  assert.deepEqual(versions(),paused)
  assert.equal(position.getX(1),2)
  assert.equal(normal.getX(1),1)
  assert.equal(position.getY(5),-4)
  assert.ok(normal.updateRanges.every(({start,count})=>start+count<=9))
  draw()
  tick(4,false)
  assert.deepEqual([position.array,normal.array],rest)
  tick(5,false)
  // Re-enter before the renderer consumes the lift reset.
  tick(1)
  assert.equal(position.getY(5),0)
  draw()
})
