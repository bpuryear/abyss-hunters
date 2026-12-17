import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {decode,unpack} from './packed.js'
import parts from './rounds.json' with {type:'json'}

// Keep the Blender pivots. Only load the selected round on its first draw.
function round(type){
  const model=new T.Group()
  model.name=type==='vls'?'Vertical':'Torpedo'
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.16})
  for(const part of parts[type]){
    const mesh=new T.Mesh(unpack(part,gunzipSync(decode(part.data)).buffer),material)
    mesh.name=model.name+' '+part.name
    mesh.position.fromArray(part.pivot)
    model.add(mesh)
  }
  return model
}

export function chaseRounds(parent,filteredLight){
  const depth={value:0}
  const cache={}
  let current
  return track=>{
    if(current)current.visible=false
    if(!track?.visible||track.impact)return
    const {type,elapsed,breach}=track
    depth.value=track.depth
    if(!cache[type]){
      cache[type]=round(type)
      if(type==='torpedo')filteredLight(cache[type],depth)
      parent.add(cache[type])
    }
    current=cache[type]
    current.visible=true
    // Sample absolute clip time so pause, camera cuts and reload agree.
    if(type==='vls'){
      const folded=T.MathUtils.clamp(1-(elapsed-breach-.15),0,1)
      const angle=folded*T.MathUtils.degToRad(58)
      current.children[1].rotation.y=angle
      current.children[2].rotation.y=-angle
    }else current.children[1].rotation.z=-Math.PI*(elapsed%2)
  }
}
