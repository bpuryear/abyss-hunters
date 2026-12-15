import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {floatPose} from '../../float.js'

// Placement stays in metres until the camera normalizes the whole composition.
export function habitats(list){
 const plates=[
  ['roads','Outer harbour','Coastal traffic','coast',86,24,[
   ['varda',-6,0,-10,-.09],['eider',50,0,-30,.36],['beacon',27,0,59,-.48],
   ['lantern',-29,0,15,0],['kittiwake',28,26,-22,-.32]]],
  ['inlet','Kelp forest','Rocky shallows','reef',3.6,1.95,[
   ['basalt',1.8,-.28,-.42,-1.2],['kelp',.62,0,-1.38,.78],['kelp',-.42,0,1.42,-.45],
   ['kelp',2.6,0,2.3,1.1],['kelp',1.8,0,-2.3,2],['kelp',3.3,0,-.8,2.7],
   ['anemone',-.69,0,-.8,.27],['anemone',-.66,0,-1,.73],['anemone',-.8,0,.46,1.1],
   ['kelp',1.96,0,1.53,1.82],['kelp',1.93,0,2.76,-.27],['kelp',3.1,0,.71,2.6],
   ['basalt',1.7,-.59,2.68,.8],['anemone',-.48,0,.58,1.48],['anemone',-.63,0,.62,2.73],
   ['cod',-.5,.78,-.24,-.15],['cod',1.55,1.48,1.38,.27],
   ...Array.from({length:9},(_,i)=>['herring',.17+i*.13,1.36+Math.sin(i*2.4)*.12,(i%3)*.56-.62+Math.sin(i)*.16,-.21])]]
 ]
 for(const [id,name,description,zone,width,height,actors] of plates){
   if(!actors.every(([key])=>list.some(a=>a.id===key)))continue
   list.push({id,name,description,zone,group:'Scenes',width,height,actors,clips:['loop']})
 }
}
export async function assemble(item,lookup){
 const root=new T.Group(),s=10/item.width
 root.scale.setScalar(s)
 const box=new T.Box3(new T.Vector3(-item.width*.15,0,-item.width*.5),new T.Vector3(item.width*.15,item.height,item.width*.5))
 const tracks=[]
 for(const [i,[id,x,y,z,yaw]] of item.actors.entries()){
   const source=await lookup(id)
   const mesh=clone(source.root.children[0])
   const body=new T.Group()
   body.add(mesh)
   root.add(body)
   const mixer=new T.AnimationMixer(mesh)
   for(const clip of source.clips)mixer.clipAction(clip).play()
   const {size}=source
   tracks.push(t=>{
     mixer.setTime(t+i*.33)
     body.position.set(x,y,z)
     body.rotation.set(0,yaw,0,'YXZ')
     if(id==='kittiwake'){
       body.position.y+=.6*Math.sin(t)
       body.rotation.z=.032*Math.sin(t*.82)
     }else if(id==='cod'||id==='herring'){
       body.position.z-=.48*Math.sin(t*.42)
       body.position.y+=.04*Math.sin(i+t)
       body.rotation.y+=.08*Math.cos(i+t*.66)
     }else if(item.zone==='coast'&&id!=='beacon'){
       const pose=floatPose(x,z,yaw,size.z,size.x,t,.22)
       body.position.y+=pose.heave-.16
       body.rotation.x=pose.pitch;body.rotation.z=pose.roll
     }
   })
 }
 const tick=t=>tracks.forEach(track=>track(t))
 tick(1.25)
 const full=new T.Box3().setFromObject(root,true)
 return {full,root,s,extent:item.width,size:box.getSize(new T.Vector3()),box,school:new T.Group(),durations:[],mixers:[],tick}
}
