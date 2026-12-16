import test from 'node:test'
import assert from 'node:assert/strict'
import {Object3D,PerspectiveCamera,Vector2} from 'three'
import {kelpBed} from './models/kelp-bed.js'
import {kelpSites} from './kelp.js'

test('kelp ambient cover matches local canopy density and survives LOD and floor shifts',()=>{
  const ground=new Object3D(),camera=new PerspectiveCamera(60,1.6,.25,400)
  const bed={id:'gebco26-2-0',elevation:()=>-14}
  const update=kelpBed({},''),anchor=new Vector2()
  ground.material={uniforms:{anchor:{value:anchor},hasKelp:{value:false},rootShade:{value:null}}}
  const sites=kelpSites(bed,0,0)
  // Use an independent all-pairs reference around a denser site.
  const p=sites.find(s=>Math.hypot(s.x,s.z)<45&&Math.hypot(s.x-62.5,s.z)<45&&
    sites.some(q=>q!==s&&Math.hypot(q.x-s.x,q.z-s.z)<2))
  assert.ok(p,'dense stand within both floor patches')
  let area=0
  for(const q of sites){
    if(q===p)continue
    const d=Math.hypot(q.x-p.x,q.z-p.z)
    area+=q.scale**2*Math.max(0,1-(d/4)**2)**2
  }
  const expected=Math.round(255*area/(1.5+area))
  assert.ok(expected>0)
  for(const [range,snap] of [[24.99,0],[25.01,0],[25.01,62.5],[24.99,62.5]]){
    anchor.x=snap
    ground.position.x=snap
    camera.position.set(p.x,p.y+3,p.z+Math.sqrt(range*range-9))
    camera.lookAt(p.x,p.y,p.z)
    update(ground,bed,camera,2.125,false)
    const mesh=ground.children[Number(range>25)]
    const {cover,habit}=mesh.geometry.attributes
    assert.ok(cover.normalized&&cover.array instanceof Uint8Array)
    assert.deepEqual(cover.updateRanges,[{start:0,count:mesh.count}])
    const i=habit.array.subarray(0,mesh.count).indexOf(Math.fround(p.form))
    assert.ok(i>=0)
    assert.equal(cover.array[i],expected)
  }
})
