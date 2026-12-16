// node tools/quay-blend.mjs /tmp/deck-assets /tmp/Norway-Lights.blend
// First build the hulls and pennants with tools/deck-export.mjs.
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {Mesh,Vector3} from 'three'
import {vesselFor} from '../regions.js'
import {scheduledSite} from '../models/scheduled-deck.js'
import {installLamps} from '../models/lamps.js'

const fps=24
function fittings(id){
  const hull=new Mesh()
  const site=scheduledSite(vesselFor({region:2},id))
  const rig=installLamps(hull,null,hull,site)
  const mesh=rig.group.children[0]
  const {geometry,skeleton}=mesh
  const {position,normal,color,skinIndex}=geometry.attributes
  // A single lamp rotates directly. Combined fittings rotate on bones.
  const pivots=skeleton?.bones??[mesh]
  const partFor=i=>skinIndex?.getX(i)??0
  const parts=pivots.map(bone=>({
    name:bone.name,pivot:bone.position.toArray(),points:[],normals:[],paint:[],indices:[],yaw:[]
  }))
  const local=[]
  const read=(attr,i)=>new Vector3().fromBufferAttribute(attr,i).toArray()
  for(let i=0;i<position.count;i++){
    const part=parts[partFor(i)]
    local.push(part.points.length)
    part.points.push(read(position,i))
    part.normals.push(read(normal,i))
    part.paint.push(read(color,i))
  }
  for(const i of geometry.index.array)parts[partFor(i)].indices.push(local[i])
  for(let frame=0;frame<=12*fps;frame++){
    rig.sample(frame/fps)
    pivots.forEach((bone,i)=>parts[i].yaw.push(bone.rotation.y))
  }
  return {id,parts}
}

const script=fileURLToPath(new URL('./quay-blend.py',import.meta.url))
// Append C05 P7 to assemble just the two Atlantic auxiliaries.
const [source,output,...ids]=process.argv.slice(2)
const ships=(ids.length?ids:['P6','P5','C06']).map(fittings)
execFileSync('blender',['--background','--factory-startup','--python-exit-code','1',
  '--python',script,'--',resolve(source),resolve(output)],{
  input:JSON.stringify({fps,ships}),stdio:['pipe',1,2]
})
