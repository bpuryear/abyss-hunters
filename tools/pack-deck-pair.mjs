// Run each tools/wave3/{puffin,bison,petrel,loon,auk,orca,tern,merlin,kite,gannet}.py in Blender with a shared
// output directory, then pass that directory to this script.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {packFleetMesh} from './pack-fleet.mjs'

const assets={}
for(const id of ['puffin','bison','petrel','loon','auk','orca','tern','merlin','kite','gannet']){
  for(const key of [id,id+'_top']){
    const bytes=readFileSync(join(process.argv[2],key+'.glb'))
    const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
    scene.updateMatrixWorld()
    assert.equal(scene.children.length,1)
    const [mesh]=scene.children
    assert.ok(mesh.isMesh)
    assets[key]=packFleetMesh(mesh)
  }
  const triangles=assets[id].triangles+assets[id+'_top'].triangles
  assert.ok(triangles<=2100)
  console.log(id,triangles)
}
writeFileSync('models/deck-pair.json',JSON.stringify(assets,null,1)+'\n')
