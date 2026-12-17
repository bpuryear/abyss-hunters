import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import assert from 'node:assert/strict'
import {packFleetMesh} from './pack-fleet.mjs'

const props={}
for(const name of ['lamp','plinth','light_plinth','skirt','locker','pod','brass_lamp','hood_lamp','box_lamp','canvas_pod','enamel','maple']){
  const data=readFileSync(join(process.argv[2],name+'.glb'))
  const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(data).buffer,'')
  scene.updateMatrixWorld()
  const mesh=scene.children[0]
  assert.equal(scene.children.length,1)
  assert.ok(mesh?.isMesh)
  if(name.endsWith('lamp')){
    const p=mesh.geometry.attributes.position
    let foot=0
    for(let i=0;i<p.count;i++){
      const r=Math.hypot(p.getX(i),p.getZ(i))
      assert.ok(r<=.94&&p.getY(i)<=2.18&&p.getY(i)>=0,name)
      if(p.getY(i)<.001)foot=Math.max(foot,r)
    }
    assert.ok(foot>0&&foot<=.38,name+' deck footprint '+foot)
  }
  props[name]=packFleetMesh(mesh)
  assert.ok(props[name].triangles<1300)
}
writeFileSync('models/outfit.json',JSON.stringify(props,null,1)+'\n')
