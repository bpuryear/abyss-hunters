// Ambient wildlife in chart space. No game entities or events.
import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {floorAt} from '../seabed.js'
import {decode,unpack} from './packed.js'
import baked from './dolphin.json' with {type:'json'}

const {sin,cos,hypot,PI}=Math
const fade=T.MathUtils.smoothstep
const tile=480
const wrap=x=>x-tile*Math.round(x/tile)

export function pod(scene,sunPosition){
  const blob=gunzipSync(decode(baked.data))
  const length=baked.vertices*3
  const geometry=unpack(baked,blob.slice(0,-length*2).buffer)
  for(const [i,name] of ['waveA','waveB'].entries()){
    const offset=blob.byteOffset+blob.length-(2-i)*length
    geometry.setAttribute(name,new T.BufferAttribute(new Int8Array(blob.buffer,offset,length),3))
  }
  const material=new T.ShaderMaterial({
    vertexColors:true,uniforms:{light:{value:1},sunPosition:{value:sunPosition}},
    vertexShader:`
      attribute vec3 waveA,waveB;
      uniform float light;
      uniform vec3 sunPosition;
      varying vec3 skin;
      varying float coverage;
      void main(){
        vec3 vertex=position+.002*(waveA*instanceColor.x+waveB*instanceColor.z);
        vec4 p=instanceMatrix*vec4(vertex,1.);
        vec3 n=normalize(mat3(instanceMatrix)*normal);
        vec3 view=normalize(cameraPosition-p.xyz);
        vec3 sun=normalize(sunPosition);
        float diffuse=.44+.42*max(0.,dot(n,sun));
        float glint=pow(max(0.,dot(n,normalize(view+sun))),36.);
        float haze=1.-exp(-.015*distance(cameraPosition,p.xyz));
        skin=mix(color*vec3(.25,.78,.94)*diffuse+vec3(.045,.19,.24)*glint,
                 vec3(.004,.085,.118),haze)*light;
        coverage=instanceColor.y;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 skin;
      varying float coverage;
      void main(){
        if(coverage<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
        gl_FragColor=vec4(skin,1.);
        #include <colorspace_fragment>
      }`
  })
  const animals=new T.InstancedMesh(geometry,material,12)
  animals.frustumCulled=false
  animals.instanceMatrix.setUsage(T.DynamicDrawUsage)
  animals.visible=false
  scene.add(animals)
  const pose=new T.Object3D(),params=new T.Color()
  const frustum=new T.Frustum(),matrix=new T.Matrix4(),limit=new T.Sphere(pose.position,1.6)
  let seed=1769
  const random=()=>(seed=seed*16807%2147483647)/2147483647
  const tracks=Array.from({length:18},()=>({
    x:tile*random(),y:tile*random(),phase:random()*2*PI,angle:random()*2*PI,
    speed:2.3+random()*.9,depth:17+random()*46,
    members:Array.from({length:2+Math.floor(random()*3)},(_,i)=>({
      along:3.9*i,side:i%2?3.2:-.9,rise:3*random()-1.5,
      scale:.81+.23*random(),phase:2*PI*random()
    }))
  }))
  function update(x,y,heading,water,camera,t,bed,banks,sink,hullY=0){
    animals.visible=false
    animals.count=0
    const eye=camera.position,below=water-eye.y
    if(below<=0||below>165)return
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    material.uniforms.light.value=sink
    const c=cos(heading),s=sin(heading)
    const east=x+c*eye.x-s*eye.z,north=y-s*eye.x-c*eye.z
    for(const track of tracks){
      const {phase,speed,angle,depth}=track
      const run=t*speed,bend=t*.064+phase,drift=7*sin(bend)
      const dx=wrap(track.x+run*sin(angle)+drift*cos(angle)-east)
      const dy=wrap(track.y+run*cos(angle)-drift*sin(angle)-north)
      if(dx*dx+dy*dy>107*107)continue
      const yaw=heading-angle-Math.atan2(.448*cos(bend),speed)
      for(const {side,along,rise,scale,phase:f} of track.members){
        const a=bend*.84+.012*along,d=depth-9*sin(a)-rise
        const px=eye.x+c*dx-s*dy+cos(yaw)*side+sin(yaw)*along
        const pz=eye.z-s*dx-c*dy-sin(yaw)*side+cos(yaw)*along
        pose.position.set(px,water-d,pz)
        const dist=eye.distanceTo(pose.position)
        if(dist>=90||!frustum.intersectsSphere(limit))continue
        const clearance=Math.min(d-3,floorAt(x+c*px-s*pz,y-s*px-c*pz,banks,bed)-d-4,
          hypot(px,water-d-hullY,Math.max(0,Math.abs(pz)-52))-11)
        const opacity=fade(clearance,0,6)*fade(below,0,4)*fade(dist,2,5)*(1-fade(dist,54,90))
        if(!opacity)continue
        pose.rotation.set(Math.atan(.48384*cos(a)/speed),yaw,.06*sin(bend+f),'YXZ')
        pose.scale.setScalar(scale)
        pose.updateMatrix()
        const beat=2*PI*t/(baked.duration*scale)+f
        animals.setMatrixAt(animals.count,pose.matrix)
        animals.setColorAt(animals.count++,params.setRGB(cos(beat),opacity,sin(beat)))
        if(animals.count===animals.instanceMatrix.count)break
      }
      if(animals.count===animals.instanceMatrix.count)break
    }
    if(animals.count){
      animals.visible=true
      animals.instanceMatrix.needsUpdate=animals.instanceColor.needsUpdate=true
    }
  }
  update.hide=()=>{animals.visible=false}
  return update
}
