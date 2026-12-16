import {gzipSync} from 'node:zlib'
import {packMesh} from './pack-mesh.mjs'

// Blender often numbers adjoining triangles consecutively. Store each jump
// modulo 65536 so repeated triangle patterns compress even at high indices.
export function packFleetMesh(mesh){
  const {vertices,triangles,binary}=packMesh(mesh)
  const indices=new Uint16Array(binary.buffer,binary.byteOffset+vertices*24,triangles*3)
  for(let i=indices.length-1;i>0;i--)indices[i]-=indices[i-1]
  return {vertices,triangles,indexDelta:true,data:gzipSync(binary,{level:9}).toString('base64')}
}
