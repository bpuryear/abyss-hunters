import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import assert from 'node:assert/strict'
import {packFleetMesh} from './pack-fleet.mjs'

const props={}
for(const name of ['lamp','plinth','pod']){
  const data=readFileSync(join(process.argv[2],name+'.glb'))
  const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(data).buffer,'')
  scene.updateMatrixWorld()
  const mesh=scene.children[0]
  assert.equal(scene.children.length,1)
  assert.ok(mesh?.isMesh)
  props[name]=packFleetMesh(mesh)
  assert.ok(props[name].triangles<1300)
}
writeFileSync('models/outfit.json',JSON.stringify(props,null,1)+'\n')
