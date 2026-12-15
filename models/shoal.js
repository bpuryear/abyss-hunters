import * as T from 'three'
import {floorAt} from '../seabed.js'
import {decode,unpack} from './packed.js'
import baked from './shoal.json' with {type:'json'}

const {sin,cos,hypot,round}=Math
const fade=T.MathUtils.smoothstep
const wrap=d=>d-120*round(d/120)

// Like marine snow, wrap in chart space beyond the visible radius. Each
// school swims along its own gently curving track on the visual clock.
export function shoal(scene){
  const geometry=unpack(baked,decode(baked.data).buffer)
  const material=new T.ShaderMaterial({
    vertexColors:true,transparent:true,depthWrite:false,
    uniforms:{sink:{value:1}},
    vertexShader:`
      uniform float sink;
      varying vec4 paint;
      void main(){
        float aft=smoothstep(-.11,.155,position.z);
        vec3 body=position;
        body.x+=.023*aft*aft*sin(instanceColor.x-10.*position.z);
        vec4 p=instanceMatrix*vec4(body,1.);
        float silver=.64+.20*abs(normal.x)+.16*sin(instanceColor.z);
        paint=vec4(color*vec3(.51,.85,.94)*silver*sink,instanceColor.y);
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec4 paint;
      void main(){
        gl_FragColor=paint;
        #include <colorspace_fragment>
      }`
  })
  const fish=new T.InstancedMesh(geometry,material,120)
  fish.frustumCulled=false
  fish.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(fish)
  const pose=new T.Object3D(),params=new T.Color()
  const frustum=new T.Frustum(),matrix=new T.Matrix4(),school=new T.Sphere(new T.Vector3(),4)
  let seed=431
  const random=()=>(seed=seed*16807%2147483647)/2147483647
  const tracks=Array.from({length:144},()=>({
    x:120*random(),y:120*random(),depth:120*random(),
    angle:random()*2*Math.PI,speed:.38+.28*random(),phase:random()*6.28,
    members:Array.from({length:8+Math.floor(5*random())},()=>({
      side:2.5*(random()-.5),along:4.6*(random()-.5),rise:1.4*(random()-.5),
      size:.92+.35*random(),phase:random()*6.28
    }))
  }))
  function update(x,y,heading,water,camera,time,bed,banks,sink){
    fish.count=0
    fish.visible=false
    const eye=camera.position,below=water-eye.y
    if(below<=0)return
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    material.uniforms.sink.value=sink
    const c=cos(heading),s=sin(heading)
    const east=x+c*eye.x-s*eye.z,north=y-s*eye.x-c*eye.z
    for(const track of tracks){
      const {angle,speed,phase}=track
      const bend=.075*time+phase,run=time*speed,drift=2.4*sin(bend)
      const dx=wrap(track.x+run*sin(angle)+drift*cos(angle)-east)
      const dy=wrap(track.y+run*cos(angle)-drift*sin(angle)-north)
      const dz=wrap(track.depth+1.3*sin(.61*bend)-below)
      if(dx*dx+dy*dy+dz*dz>56*56)continue
      const center=school.center.set(eye.x+c*dx-s*dy,eye.y-dz,eye.z-s*dx-c*dy)
      if(!frustum.intersectsSphere(school))continue
      const depth=below+dz
      const clear=Math.min(depth-8,floorAt(east+dx,north+dy,banks,bed)-depth-5,
        hypot(center.x,center.y,Math.max(0,Math.abs(center.z)-52))-14)
      const alpha=fade(clear,0,5)*fade(below,0,4)
      if(!alpha)continue
      const yaw=heading-angle-Math.atan2(.18*cos(bend),speed)
      for(const f of track.members){
        const beat=f.phase+time*.81
        const side=f.side+.12*sin(beat),along=f.along+.14*cos(beat)
        pose.position.set(center.x+side*cos(yaw)-along*sin(yaw),center.y+f.rise+.1*sin(beat),
          center.z-side*sin(yaw)-along*cos(yaw))
        const dist=eye.distanceTo(pose.position)
        const opacity=alpha*fade(dist,2,6)*(1-fade(dist,28,52))
        if(!opacity)continue
        pose.rotation.set(.12*cos(beat),yaw-.16*cos(beat),.13*sin(beat),'YXZ')
        pose.scale.setScalar(f.size)
        pose.updateMatrix()
        fish.setMatrixAt(fish.count,pose.matrix)
        fish.setColorAt(fish.count++,params.setRGB(f.phase+time*14/f.size,opacity,beat))
        if(fish.count===fish.instanceMatrix.count)break
      }
      if(fish.count===fish.instanceMatrix.count)break
    }
    if(fish.count){
      fish.visible=true
      fish.instanceMatrix.needsUpdate=fish.instanceColor.needsUpdate=true
    }
  }
  update.hide=()=>{fish.visible=false}
  return update
}
