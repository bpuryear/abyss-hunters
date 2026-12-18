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

test('rotated normals match signed rounding at half steps and saturate before Int16 storage',()=>{
  const root=new Object3D(),geometry=new BufferGeometry()
  const values=[1,-1,3,-3,32767,-32768].flatMap(v=>[0,0,v,v,0,v])
  const position=new Float32BufferAttribute(new Float32Array(values.length),3)
  const normal=new Int16BufferAttribute(values,3,true)
  geometry.setAttribute('position',position)
  geometry.setAttribute('normal',normal)
  const angles=[0,30,-30,45,-45,60,-60,120,-120,150,-150,180,0]
  const keys=angles.map((angle,time)=>[time,angle,0])
  deckBatteries(root,geometry,[{base:[0,0,0],joint:[0,0,0],range:[0,normal.count,normal.count],keys}])
  // sin(30°) rounds to just below 0.5 here. Adding 0.5 before flooring can lose that bit.
  const pack=v=>Math.max(-32767,Math.min(32767,Math.round(v)))||0
  for(let t=1;t<angles.length;t++){
    root.userData.animateDeck(t,8,0,true,0)
    const a=angles[t]*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
    for(let i=0;i<values.length;i+=3){
      const x=values[i],z=values[i+2]
      assert.equal(normal.array[i],pack(c*x+s*z))
      assert.equal(normal.array[i+2],pack(-s*x+c*z))
    }
  }
})
