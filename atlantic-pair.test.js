import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {historical,patrolContact} from './historical.js'
import {vesselFor} from './regions.js'
import {weatherHull} from './weathering.js'

const pair=[
  {id:'C04',name:'Victor III',diameter:6.52,axes:[[0,0,51.72]]},
  {id:'P9',name:'Oberon',diameter:2.582,axes:[[-2.35,-1.35,42.1],[2.35,-1.35,42.1]]}
]

function checkGeometry(g){
  const {position,normal,color}=g.attributes
  for(const attr of [position,normal,color]){
    assert.equal(attr.count,position.count)
    assert.ok(attr.array.every(Number.isFinite))
  }
  const box=new Box3(),{start,count}=g.drawRange
  const end=g.index?start+count:position.count
  assert.equal((end-start)%3,0)
  const read=(attr,i)=>new Vector3().fromBufferAttribute(attr,g.index?g.index.getX(i):i)
  for(let i=start;i<end;i+=3){
    const a=read(position,i),b=read(position,i+1),c=read(position,i+2)
    box.expandByPoint(a).expandByPoint(b).expandByPoint(c)
    const face=b.sub(a).cross(c.sub(a))
    assert.ok(face.lengthSq()>0,'invalid triangle at '+i)
    for(let j=i;j<i+3;j++){
      const n=read(normal,j)
      assert.ok(Math.abs(n.length()-1)<1e-5,'non-unit normal at '+j)
      assert.ok(face.dot(n)>0,'inverted normal at '+j)
    }
  }
  return box
}

for(const {id,name,diameter,axes} of pair){
  const unit=vesselFor({region:2},id)
  test(id+' uses the 1987 '+name+' hull at both detail levels',()=>{
    assert.equal(unit.name,name)
    const root=patrolContact(unit,1987)
    weatherHull(root)
    for(const stage of [1,2,0])root.userData.setDamage(stage)
    assert.equal(root.children.length,1)
    assert.equal(root.userData.surfaceDraft,id==='P9'?1.15:undefined)
    const hull=root.children[0],g=hull.geometry,full=g.attributes.position.count
    const reduced=g.index.count-full
    assert.ok(full/3<5500&&reduced>0&&reduced<.8*full)
    assert.ok(g.index.array.subarray(0,full).every((v,i)=>v===i))
    assert.ok(g.index.array.every(i=>i<full))
    assert.deepEqual(g.drawRange,{start:0,count:full})
    const close=checkGeometry(g)
    for(const {x,z} of [close.min,close.max]){
      assert.ok(Math.abs(Math.abs(z)-unit.length/2)<.05)
      assert.ok(Math.abs(Math.abs(x)-unit.beam*.675)<.05)
    }

    // Camera bob inside the overlap must retain the previous range.
    const buffers=[g.index,...Object.values(g.attributes)]
    const versions=buffers.map(a=>a.version)
    for(const [ppm,far] of [[2.5,false],[2.49,true],[2.69,true],[2.7,false]]){
      root.userData.setHullDetail(ppm)
      assert.equal(root.children[0].geometry,g)
      assert.deepEqual(g.drawRange,far?{start:full,count:reduced}:{start:0,count:full})
      assert.deepEqual(buffers.map(a=>a.version),versions)
      if(ppm===2.49){
        const farBox=checkGeometry(g)
        // At distance only the upper handrail can change the bounds.
        assert.ok(farBox.min.equals(close.min))
        assert.ok(farBox.max.distanceTo(close.max)<.1)
        assert.ok(reduced/3<2200)
      }
    }
  })

  test(name+' screw geometry stays on its shaft and disposes with the hull',()=>{
    const hull=patrolContact(unit,1987).children[0]
    assert.equal(hull.children.length,axes.length)
    const pending=new Set()
    for(const [i,screw] of hull.children.entries()){
      assert.deepEqual(screw.position.toArray(),axes[i])
      const g=screw.geometry,p=g.attributes.position
      assert.ok(p.count/3<1200)
      checkGeometry(g)
      let radius=0
      for(let j=0;j<p.count;j++)radius=Math.max(radius,Math.hypot(p.getX(j),p.getY(j)))
      assert.ok(Math.abs(2*radius-diameter)<.01)
      for(const resource of [g,screw.material]){
        pending.add(resource)
        resource.addEventListener('dispose',()=>pending.delete(resource))
      }
    }
    hull.geometry.dispose()
    assert.equal(pending.size,0)
  })

  test(name+' screw phase follows patrol time, speed and loss across zoom and reload',()=>{
    const root=patrolContact(unit,1987)
    function check(t,speed,loss,pixels,turns,visible=true){
      const ppm=pixels/diameter
      root.userData.setHullDetail(ppm)
      root.userData.spinScrew(t,speed,loss,ppm)
      for(const [i,screw] of root.children[0].children.entries()){
        assert.ok(Math.abs(screw.rotation.z-(i?-1:1)*turns*2*Math.PI)<1e-8)
        assert.equal(screw.visible,visible)
      }
    }
    check(10,9,0,20,0)
    check(10.5,9,0,20,.25)
    check(10.5,9,0,4,.25) // paused in the visibility overlap
    check(11,9,0,3.49,.5,false)
    check(11.5,9,0,4,.75,false)
    check(11.5,9,0,4.51,.75)
    check(12,9,1,20,.8625)
    check(13,9,2,20,.8625)
    check(14,9,2,20,.8625)
    check(14.5,0,0,20,.8625)
    check(14.5,-9,0,20,.8625)
    check(15,-9,0,20,.6125)
    check(14.5,-9,0,20,-.25) // rewind seeds a fresh visual phase
    const restored=patrolContact(unit,1987)
    restored.userData.spinScrew(14.5,-9,0,20/diameter)
    const phases=model=>model.children[0].children.map(s=>s.rotation.z)
    assert.deepEqual(phases(restored),phases(root))
  })
}

test('other periods, Sable and flexible hulls keep their own rig',()=>{
  function unchanged(root){
    assert.equal(root.userData.setHullDetail,undefined)
    assert.equal(root.userData.spinScrew,undefined)
  }
  for(const {id} of pair){
    const unit=vesselFor({region:2},id)
    unchanged(historical(unit,1987))
    unchanged(patrolContact(unit,1944))
    unchanged(historical(unit,1987,true))
    unchanged(historical(unit,1987,false,true))
  }
  const sable=vesselFor({region:2},'Sable')
  unchanged(patrolContact(sable,1987))
  unchanged(historical(sable,1987,true))
})
