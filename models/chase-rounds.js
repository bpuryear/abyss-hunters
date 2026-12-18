import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {decode,unpack} from './packed.js'
import parts from './rounds.json' with {type:'json'}

// Use the existing panel breaks in tools/rounds/torpedo.py. Keep the dark
// rubber dome and gold trim against a longer, faded yellow forebody.
function incomingPaint({attributes:{position,color}}){
  const collar=new T.Color(0xe0c889),upper=new T.Color(0x9bb2aa)
  const pigment=new T.Color()
  for(let i=0;i<position.count;i++){
    const z=position.getZ(i)
    if(z< -2.51||z>1.77||Math.hypot(position.getX(i),position.getY(i))>.291)continue
    pigment.fromBufferAttribute(color,i)
    const coat=pigment.getHex()
    if(coat!==0x415655&&coat!==0x526667)continue
    if(z< -1.14) pigment.copy(collar)
    else pigment.lerp(upper,T.MathUtils.smoothstep(position.getY(i),-.21,.23))
    color.setXYZ(i,pigment.r,pigment.g,pigment.b)
  }
}

// Keep the Blender pivots. Only load the selected round on its first draw.
function round(type,incoming){
  const model=new T.Group()
  model.name=type==='vls'?'Vertical':'Torpedo'
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.16})
  for(const part of parts[type]){
    const mesh=new T.Mesh(unpack(part,gunzipSync(decode(part.data)).buffer),material)
    if(incoming&&!model.children.length)incomingPaint(mesh.geometry)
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
    const incoming=type==='torpedo'&&track.incoming===true
    const key=incoming?'incoming':type
    if(!cache[key]){
      cache[key]=round(type,incoming)
      if(type==='torpedo')filteredLight(cache[key],depth)
      parent.add(cache[key])
    }
    current=cache[key]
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
