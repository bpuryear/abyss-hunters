import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {historical} from './historical.js'
import {regions,vesselFor} from './regions.js'
import {weatherHull} from './weathering.js'
import {installGrounding} from './grounding-hull.js'

// Local Y at both stops and local Z. Keep these in sync with the art handoff.
const poses={
  1987:[12.5585,16.1585,-12.04908],
  1944:[11.0705,13.6705,-2.35356],
  1943:[10.163,12.763,-3.5776],
  1917:[7.79,9.69,.97576]
}

for(const [region,{year}] of regions.entries()){
  const boat=vesselFor({region},'Sable')
  test(year+' moving mast stays inside one draw and carries its lens at every pose',()=>{
    const npc=historical(boat,year)
    assert.equal(npc.getObjectByName('MastLens'),undefined)
    const model=weatherHull(historical(boat,year,true,true))
    const [mesh]=model.children,g=mesh.geometry
    assert.equal(model.children.length,1)
    assert.equal(g.groups.length,0)
    const {position}=g.attributes
    const initial=position.array.slice(),normals=g.attributes.normal.array.slice()
    const lens=model.getObjectByName('MastLens')
    assert.equal(lens.parent,mesh)
    const [low,high,z]=poses[year]
    const sphere=g.boundingSphere.clone()
    const set=model.userData.setMast
    const point=new Vector3()
    for(const fraction of [0,.5,1,.9,.25,-1,2,0]){
      set(fraction)
      const amount=Math.max(0,Math.min(1,fraction))*(high-low)
      assert.ok(lens.position.distanceTo(new Vector3(0,low+amount,z))<1e-6)
      assert.deepEqual(lens.quaternion.toArray(),[0,0,0,1])
      // A probe from the bow must hit a front-facing pane just behind
      // the anchor. This also catches reversed winding or a missing face.
      const ray=new Raycaster(lens.position.clone().add(new Vector3(0,0,-1)),new Vector3(0,0,1))
      const [hit]=ray.intersectObject(mesh)
      assert.ok(hit&&Math.abs(hit.distance-1.004)<1e-5&&hit.face.normal.z<-.99)
      let moved=0
      for(let i=0;i<position.count;i++){
        point.fromBufferAttribute(position,i)
        const delta=point.y-initial[i*3+1]
        if(delta===0)continue
        moved++
        assert.ok(point.y>boat.beam*.5&&Math.abs(delta-amount)<2e-6)
        assert.equal(point.x,initial[i*3])
        assert.equal(point.z,initial[i*3+2])
        assert.ok(sphere.containsPoint(point))
      }
      assert.equal(moved,amount?240:0)
      assert.deepEqual(g.attributes.normal.array,normals)
      const version=position.version
      set(fraction)
      set(NaN)
      assert.equal(position.version,version)
    }
    assert.deepEqual(position.array,initial)
    model.position.set(3,-5,17)
    model.rotation.set(-.11,.7,.08)
    set(1)
    assert.ok(lens.getWorldPosition(point).distanceTo(model.localToWorld(new Vector3(0,high,z)))<1e-6)
  })

  test(year+' mast animation and existing hull deformation are independent',()=>{
    const model=weatherHull(historical(boat,year,true,true))
    const ground=installGrounding(model,boat)
    const {position}=model.children[0].geometry.attributes
    const initial=position.array.slice()
    const marks=[{bay:1,severity:.95,time:0}]
    ground(marks,2)
    const dent=position.array.slice()
    assert.ok(dent.some((v,i)=>v!==initial[i]))
    model.userData.setMast(.6)
    ground([],3)
    const raised=position.array.slice()
    assert.ok(raised.some((v,i)=>v!==initial[i]))
    ground(marks,4)
    model.userData.setMast(0)
    assert.deepEqual(position.array,dent)
    ground([],5)
    assert.deepEqual(position.array,initial)
  })
}
