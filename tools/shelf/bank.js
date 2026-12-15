import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {height,sequence} from './sea.js'

const baseSites=[
 {name:'The Mistral',x:-2,z:-10,y:4,range:15,back:20,level:4.15},
 {name:'Basalt gate',x:24,z:-14,y:4,range:12,back:15,level:3.6},
 {name:'Anemone garden',x:27,z:17,y:.39,range:8,back:9,level:2.54},
 {name:'Skate nursery',x:-18,z:28,y:1.1,range:10,back:11,level:2.72},
 {name:'Kelp strand',x:-29,z:-4,y:1.25,range:9,back:10,level:2.9}
]

export function populate(scene,assets,sea){
 const sites=baseSites.slice()
 const subjects={},blocks=[],tracks=[],random=sequence(12367)
 const bodies=new Map(),batches=[],animated=[]
 const up=new T.Vector3(0,1,0)
 const floor=height
 function add(id,x,y,z,yaw=0,scale=1){
   const src=assets[id],obj=clone(src.scene)
   const pivot=new T.Group()
   pivot.add(obj)
   pivot.position.set(x,y,z)
   pivot.rotation.y=yaw
   pivot.scale.setScalar(scale)
   subjects[id]??=pivot
   scene.add(pivot)
   animated.push({pivot,radius:src.size.length()*scale})
   if(src.animations.length){
     const animator=new T.AnimationMixer(obj)
     for(const clip of src.animations)animator.clipAction(clip).play()
     const offset=random()*4
     tracks.push(t=>animator.setTime(t+offset))
   }
   return pivot
 }
 function ground(id,x,z,yaw=0,scale=1,offset=0){
   const src=assets[id]
   const y=floor(x,z)+offset-(['plumose','urchins'].includes(id)?.076*scale:0)
   const w=src.size.x*scale,h=src.size.y*scale,d=src.size.z*scale
   if(h>1.7&&id!=='kelp')blocks.push({x,z,y:y+h,halfX:w*.45,halfZ:d*.45,c:Math.cos(yaw),s:Math.sin(yaw)})
   for(let i=-1;i<=1;i++){
     sea.shade(x+Math.sin(yaw)*i*d*.28,z+Math.cos(yaw)*i*d*.28,Math.max(.47,Math.min(w,d)*.79),.76)
   }
   if(src.animations.length)return add(id,x,y,z,yaw,scale)
   const m=new T.Matrix4().makeRotationAxis(up,yaw).scale(new T.Vector3(scale,scale,scale)).setPosition(x,y,z)
   if(w<3.5){
     const n=new T.Vector3(floor(x-.5,z)-floor(x+.5,z),1,floor(x,z-.5)-floor(x,z+.5)).normalize()
     const tilt=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(up,n))
     m.setPosition(0,0,0).premultiply(tilt).setPosition(x,y,z)
   }
   if(!bodies.has(id))bodies.set(id,[])
   bodies.get(id).push(m)
 }
 ground('mistral',-2,-10,1.1,1,-1.08)
 for(const [x,z,f,yaw] of [[18,-13,1,.26],[30,-17,1.2,-.55],[31,-22,.96,.4],[17,-21,.86,-.24],[23,-28,.7,.12],[-20,-21,1,.43],[-29,-25,.73,2],[-39,-13,1.2,2],[5,-38,.73,1.2],[42,7,.88,-.22]]){
   ground('columns',x,z,yaw,f,-.53)
 }
 for(let i=0;i<20;i++){
   const a=i*2.4,r=53+random()*12
   ground('columns',Math.sin(a)*r,Math.cos(a)*r,a,.85+random(),-1.2)
 }
 for(const [x,z,scale] of [[-11,1,.92],[9,-1,.73],[13,-17,.7],[21,-18,.96],[35,15,.86],[21,14,1.1],[-24,24,.7],[-15,21,.89],[-33,-4,.62],[-24,-6,.8],[-7,-25,1],[-19,-15,1.2]]){
   ground('ledge',x,z,random()*6,scale,-.31)
 }
 // Leave the approach to each observation station open.
 function inLane(x,z){return sites.some(a=>Math.abs(x-a.x)<3.2&&z>=a.z-2&&z<=a.z+a.back+6)}
 for(let i=0;i<130;i++){
   const x=random()*90-45,z=random()*86-40
   if(inLane(x,z))continue
   if(i%5===0)ground('basalt',x,z,random()*6,.6+random()*.72,-.26)
   ground('shingle',x,z,random()*6,.48+random()*.91,-.106)
   if(i%4===1)ground('seapens',x+1,z+.91,random()*5,.7+random()*.59)
 }
 for(let i=0;i<11;i++){
   const x=27+Math.sin(i*2.4)*(1.42+.27*i),z=17+Math.cos(i*2.4)*(1.25+.21*i)
   ground(['plumose','urchins','seapens'][i%3],x,z,random()*6,.69+random()*.53,-.018)
 }
 for(const [id,x,z] of [['plumose',27,17],['urchins',27.77,17.26],['seapens',26.45,16.75],['fan',25,15.3],['fan',29,15.4],['shingle',27.86,14.2],['shingle',24.47,17.42],['shingle',29.35,16.78],['seapens',-21.4,30.2],['seapens',-20,27],['urchins',-16,26],['plumose',-8,-2],['fan',-7,-1],['fan',4,-3],['seapens',-5,1],['seapens',1,1],['plumose',-4,3],['urchins',-1,4],['fan',21,-9],['fan',27,-11],['urchins',23,-12],['plumose',25,-12],['seapens',24,-9]]){
   ground(id,x,z,.6,1.04,-.014)
 }
 for(const [x,z] of [[26.65,17.38],[26.83,17.45],[27.39,17.29]])ground('anemone',x,z,x*5,1,-.013)
 for(let i=0;i<15;i++){
   const x=-29+Math.cos(2.4*i)*(1.2+i*.28),z=-4+Math.sin(2.4*i)*(1.1+i*.19)
   ground('kelp',x,z,random()*6,.83+random()*.63,-.045)
   ground(i%2?'urchins':'plumose',x+.7,z-.48,random()*6,.85,-.025)
 }
 if(assets.lobster){
   for(const [x,z,r] of [[-.71,17.6,.4],[.65,17.58,.32],[.16,18.68,.33],[-.49,18.62,.21],[.8,18.4,.19]]){
     ground('shingle',x,z,2.73*x,r,-.035)
   }
   ground('urchins',.59,17.81,.14,.4,-.014)
 }
 for(const [id,poses] of bodies){
   const src=assets[id].scene
   src.updateMatrixWorld(true)
   src.traverse(part=>{
     if(!part.isMesh)return
     const batch=new T.InstancedMesh(part.geometry,part.material,poses.length)
     part.geometry.computeBoundingSphere()
     const instances=poses.map(pose=>{
       const transform=pose.clone().multiply(part.matrixWorld)
       return {transform,sphere:part.geometry.boundingSphere.clone().applyMatrix4(transform)}
     })
     batch.frustumCulled=false
     batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
     batches.push({id,batch,instances})
     batch.receiveShadow=true
     batch.castShadow=['columns','ledge','mistral','basalt'].includes(id)
     scene.add(batch)
   })
 }
 function swim(id,x,z,high,rx,rz,rate,phase){
   const obj=add(id,0,0,0)
   tracks.push(t=>{
     const a=t*rate+phase
     const px=x+rx*Math.sin(a),pz=z+rz*Math.cos(a)
     obj.position.set(px,high+Math.max(-.1,floor(px,pz))+.1*Math.sin(t*.65+phase),pz)
     obj.rotation.set(.032*Math.cos(t+phase),Math.atan2(-rx*Math.cos(a),rz*Math.sin(a)),.047*Math.sin(phase+t*.6),'YXZ')
   })
 }
 swim('skate',-18,28,.82,2.25,1.75,.21,-.65)
 swim('skate',-20,26,1.18,1.9,2.1,.18,2.4)
 swim('dogfish',-18,27,2.1,3.95,2.9,.26,.21)
 swim('dogfish',24,-11,3.25,3.35,2.85,.23,1.54)
 swim('dogfish',-2,-2,2.25,5.5,2.63,.2,-.14)
 swim('cod',-28,-3,1.7,2,2.4,.28,.1)
 swim('cod',-30,-3,2.1,1.8,1.83,.25,.73)
 swim('cod',26,16,1.2,3.2,2,.22,1.12)
 for(let i=0;i<18;i++)swim('herring',-2+random()*2,-2+random()*1.4,3+random()*1.15,6.5,3,.115,-.23+random()*.45)
 if(assets.dolphin){
   sites.push(
    {name:'White-beaked dolphins',id:'dolphin',x:-3,z:-30,y:11,range:12,back:16,level:11},
    {name:'Grey seal',id:'seal',x:-27,z:-16,y:8,range:9,back:13,level:8},
    {name:'Lion’s mane',id:'medusa',x:9,z:23,y:6,range:7,back:10,level:6},
    {name:'Atlantic wolffish',id:'wolffish',x:32,z:0,y:1.4,range:7,back:10,level:3},
    {name:'European lobster',id:'lobster',x:0,z:18,y:floor(0,18)+.07,range:5,back:8,level:2.45}
   )
   // Gentle bank on a constant-radius turn. Pair swims in echelon.
   function circuit(i,r,speed,phase,rise,scale=1){
     const {id,x,y,z}=sites[i],animal=add(id,0,0,0,0,scale)
     tracks.push(t=>{
       const a=t*speed/r+phase,heave=1.6*a+.7
       animal.position.set(x+r*Math.sin(a),y+rise+.62*Math.sin(heave),z+r*Math.cos(a))
       animal.rotation.set(Math.atan(.992*Math.cos(heave)/r),a-Math.PI/2,-.12+.06*Math.sin(heave),'YXZ')
     })
   }
   circuit(5,7.2,2.65,-.46,0)
   circuit(5,5.1,2.65*5.1/7.2,-.84,-1.7,.86)
   circuit(6,4.7,1.39,-.37,0)
   const jelly=add('medusa',9,6.7,23)
   tracks.push(t=>{
     jelly.position.set(9+.55*Math.sin(.27*t),6.7+.15*Math.sin(t*2*Math.PI/3.5),23+.25*Math.cos(.38*t))
     jelly.rotation.set(.075*Math.sin(t*.32),.12*t,.12*Math.cos(.27*t))
   })
   swim('wolffish',32,0,1.07,2.2,1.8,.21,-.35)
   const lobster=add('lobster',0,floor(0,18),18,1.15)
   sea.settle(lobster)
 }
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),test=new T.Sphere()
 return {sites,blocks,subjects,animate(t){tracks.forEach(track=>track(t))},cull(camera){
   camera.updateMatrixWorld()
   frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   for(const {pivot,radius} of animated){
     test.center.copy(pivot.position);test.radius=radius
     pivot.visible=frustum.intersectsSphere(test)&&camera.position.distanceTo(test.center)<32+radius
   }
   for(const {id,batch,instances} of batches){
     let n=0
     for(const {transform,sphere} of instances){
       const distance=camera.position.distanceTo(sphere.center)-sphere.radius
       if(distance>46||!frustum.intersectsSphere(sphere)&&distance>16)continue
       batch.setMatrixAt(n++,transform)
     }
     batch.count=n;batch.visible=n>0
     if(n)batch.instanceMatrix.needsUpdate=true
   }
 }}
}
