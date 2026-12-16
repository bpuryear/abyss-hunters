import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {decode,unpack} from './packed.js'

// One rigid bone per fitting, one draw for the whole working deck. Reconstruct
// the sampled Blender keys directly from the clock to survive skips and seeks.
export function workingDeck(asset){
  const g=unpack(asset,gunzipSync(decode(asset.data)).buffer)
  const mesh=new T.SkinnedMesh(g,new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.74,metalness:.08
  }))
  mesh.name='Working deck'
  mesh.userData.fitting=true
  const index=new Uint8Array(asset.vertices*4),weight=new Uint8Array(index.length)
  let v=0
  const bones=asset.tracks.map(({count,label},i)=>{
    const bone=new T.Bone()
    bone.name=label
    mesh.add(bone)
    for(let j=0;j<count;j++,v++){
      index[v*4]=i
      weight[v*4]=255
    }
    return bone
  })
  g.setAttribute('skinIndex',new T.Uint8BufferAttribute(index,4))
  g.setAttribute('skinWeight',new T.Uint8BufferAttribute(weight,4,true))
  const skeleton=new T.Skeleton(bones)
  mesh.bind(skeleton)
  g.addEventListener('dispose',()=>skeleton.dispose())
  const p=new T.Vector3()
  let radius=0,start=0
  const axle=new T.Vector3(1,0,0)
  const parts=asset.tracks.map(({axis,pivot,period,amplitude,delay,slide,count,radius:wheelRadius},i)=>{
    const origin=new T.Vector3(...pivot)
    const direction=new T.Vector3(...axis)
    const travel=origin.length()+(slide?Math.abs(amplitude):0)
    for(let j=0;j<count;j++)radius=Math.max(radius,travel+p.fromBufferAttribute(g.attributes.position,start++).length())
    const bone=bones[i]
    // Fixed footings share the skinned draw, but require no updates.
    bone.position.copy(origin)
    if(!amplitude)return null
    const spin=!slide&&Math.abs(amplitude)===2*Math.PI
    const key=t=>spin?amplitude*(t+delay)/period:
      amplitude*(.5-.5*Math.cos((t+delay)*2*Math.PI/period))
    const poses=Float32Array.from({length:97},(_,n)=>key(n/8))
    return (frame,f)=>{
      const value=poses[frame]+(poses[frame+1]-poses[frame])*f
      if(slide){
        bone.position.copy(origin).addScaledVector(direction,value)
        if(wheelRadius)bone.quaternion.setFromAxisAngle(axle,-value/wheelRadius)
      }else bone.quaternion.setFromAxisAngle(direction,value)
    }
  }).filter(Boolean)
  mesh.boundingSphere=new T.Sphere(new T.Vector3(),radius)
  let previous
  function sample(time){
    if(previous===time)return
    previous=time
    const pose=((time%12+12)%12)*8
    const frame=Math.floor(pose)
    for(const move of parts)move(frame,pose-frame)
  }
  sample(0)
  return {mesh,sample}
}
