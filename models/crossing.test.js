import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {newConvoy} from '../convoy.js'
import {crossingModel,showCrossing} from './crossing.js'

// Metres from the loaded waterline. The two 148 m hulls have different
// mast heights, so swapping their packed assets must fail even at game scale.
const fleet=[
  ['G1','Fjord',148,22,8,31.72],
  ['G2','Bergen',148,22,8,29.41],
  ['G3','Puffin',42,11,3.8,17.76]
]

test('detailed crossing models are limited to the selected 1987 civilian outside Economy',()=>{
  assert.deepEqual(newConvoy(7).members.map(v=>[v.id,v.name]),fleet.map(([id,name])=>[id,name]))
  for(const [id] of fleet){
    for(const year of [undefined,1917,1943,1944,1987]){
      for(const focused of [false,true])for(const economy of [false,true]){
        assert.equal(showCrossing(year,id,focused,economy),year===1987&&focused&&!economy,
          JSON.stringify({year,id,focused,economy}))
      }
    }
  }
  for(const id of ['G0','G4','G10','P5','Sable','Puffin','toString','__proto__',undefined]){
    assert.equal(showCrossing(1987,id,true,false),false)
    assert.throws(()=>crossingModel(id))
  }
})

for(const [id,name,length,beam,draft,height] of fleet){
  test(name+' keeps scale, orientation and complete indexed geometry in one mesh',async()=>{
    const root=crossingModel(id)
    assert.ok(root.isGroup)
    assert.equal(root.children.length,1)
    const [mesh]=root.children
    assert.ok(mesh.isMesh&&mesh.visible&&mesh.material.vertexColors)
    assert.equal(mesh.material.transparent,false)
    const {min,max}=new Box3().setFromObject(root,true)
    // Allow fenders and deck fittings to project beyond the shell.
    for(const [axis,size] of [['z',length],['x',beam]]){
      assert.ok(Math.abs(min[axis]+size/2)<.4)
      assert.ok(Math.abs(max[axis]-size/2)<.4)
    }
    assert.ok(Math.abs(min.y+draft)<.1)
    assert.ok(Math.abs(max.y-height)<.25)

    const g=mesh.geometry,{position,normal,color}=g.attributes
    assert.ok(g.index.array instanceof Uint16Array)
    assert.ok(g.index.count>0&&g.index.count%3===0)
    assert.ok(g.index.array.every(i=>i<position.count))
    assert.equal(new Set(g.index.array).size,position.count)
    assert.ok(color.normalized&&color.array instanceof Uint16Array)
    for(const attr of [position,normal,color]){
      assert.equal(attr.itemSize,3)
      assert.equal(attr.count,position.count)
      assert.ok(attr.array.every(Number.isFinite))
    }
    const a=new Vector3(),b=new Vector3(),c=new Vector3()
    let bow=0,stern=0,bright=0,dark=1
    for(let i=0;i<position.count;i++){
      // Signed 16-bit normals round by up to half a unit per component.
      assert.ok(Math.abs(a.fromBufferAttribute(normal,i).length()-1)<.00003,'normal '+i)
      a.fromBufferAttribute(color,i)
      bright=Math.max(bright,a.x,a.y,a.z)
      dark=Math.min(dark,a.x,a.y,a.z)
      if(Math.abs(position.getY(i))>=draft/2)continue
      if(position.getZ(i)<-.45*length)bow=Math.max(bow,Math.abs(position.getX(i)))
      if(position.getZ(i)>.45*length)stern=Math.max(stern,Math.abs(position.getX(i)))
    }
    assert.ok(bright>.7&&dark<.05)
    assert.ok(bow>0&&bow<stern,'bow must point toward negative Z')
    for(let i=0;i<g.index.count;i+=3){
      a.fromBufferAttribute(position,g.index.array[i])
      b.fromBufferAttribute(position,g.index.array[i+1])
      c.fromBufferAttribute(position,g.index.array[i+2])
      assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>0,'collapsed face '+i/3)
    }
    // Every triangle must stay within its finish range, including the
    // removable rigging. A wrong final range can silently hide the glass.
    const {default:packed}=await import('./crossing/'+name.toLowerCase()+'.json',{with:{type:'json'}})
    const finish={Hull:0,Glass:1,Rubber:2,Detail:3,Rigging:3}
    const coating=g.attributes.coatingType
    assert.equal(coating.count,position.count)
    assert.deepEqual(packed.ranges.map(r=>r.name),['Hull','Detail','Glass',...(id==='G3'?['Rubber']:[]),'Rigging'])
    let start=0,corner=0
    for(const part of packed.ranges){
      const end=start+part.vertices,next=corner+3*part.triangles
      assert.ok(end>start&&next>corner)
      assert.ok(coating.array.subarray(start,end).every(v=>v===finish[part.name]))
      assert.ok(g.index.array.subarray(corner,next).every(v=>v>=start&&v<end))
      start=end
      corner=next
    }
    assert.equal(start,position.count)
    assert.equal(corner,g.index.count)
    const {index}=g,indices=index.array.slice()
    root.userData.setRiggingDetail(0)
    assert.equal(g.drawRange.start,0)
    assert.equal(g.drawRange.count,index.count-3*packed.ranges.at(-1).triangles)
    root.userData.setRiggingDetail(Infinity)
    assert.equal(g.drawRange.start,0)
    assert.ok(g.drawRange.count>=index.count)
    assert.equal(g.index,index)
    assert.deepEqual(index.array,indices)
    g.dispose()
    mesh.material.dispose()
  })
}
