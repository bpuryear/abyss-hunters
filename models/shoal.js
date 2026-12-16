import * as T from 'three'
import {floorAt} from '../seabed.js'
import {decode,unpack} from './packed.js'
import {distantHerring} from './herring-lod.js'
import baked from './shoal.json' with {type:'json'}

const {sin,cos,hypot,round}=Math
const fade=T.MathUtils.smoothstep
const capacity=240
const wrap=d=>d-120*round(d/120)

// Like marine snow, wrap in chart space beyond the visible radius. Each
// school swims along its own gently curving track on the patrol clock.
export function shoal(scene,sunPosition=new T.Vector3(-6,12,5)){
  const geometry=unpack(baked,decode(baked.data).buffer)
  const material=new T.ShaderMaterial({
    vertexColors:true,transparent:true,depthWrite:false,
    uniforms:{sink:{value:1},sunPosition:{value:sunPosition}},
    vertexShader:`
      uniform float sink;
      uniform vec3 sunPosition;
      varying vec4 paint;
      varying vec2 flankPoint;
      varying float sheen;
      void main(){
        flankPoint=position.zy;
        float t=clamp((position.z+.11)/.265,0.,1.);
        float aft=t*t*(3.-2.*t);
        float stroke=instanceColor.x-10.*position.z;
        vec3 body=position;
        body.x+=.023*aft*aft*sin(stroke);
        // Shear the normal with the stroke so the tail catches the light.
        float slope=.023*aft*(12.*t*(1.-t)/.265*sin(stroke)-10.*aft*cos(stroke));
        vec3 bent=normal-vec3(0.,0.,slope*normal.x);
        vec4 p=instanceMatrix*vec4(body,1.);
        vec3 n=normalize(mat3(instanceMatrix)*bent);
        vec3 sun=normalize(sunPosition);
        vec3 view=normalize(cameraPosition-p.xyz);
        float glint=pow(max(0.,dot(n,normalize(view+sun))),14.);
        float range=distance(cameraPosition,p.xyz);
        glint*=1.-.32*smoothstep(9.,26.,range);
        sheen=.24+.76*smoothstep(.05,.92,dot(n,normalize(view+sun)));
        float silver=.48+.38*max(0.,dot(n,sun))+.09*sin(instanceColor.z);
        vec3 flank=color*vec3(.51,.85,.94)*silver+vec3(.06,.14,.17)*glint;
        float haze=1.-exp(-.017*range);
        paint=vec4(mix(flank,vec3(.004,.085,.118),haze)*sink,instanceColor.y);
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec4 paint;
      varying vec2 flankPoint;
      varying float sheen;
      void main(){
        // Features in bind-pose metres, filtered out before they can flicker.
        vec2 q=flankPoint;
        float px=max(.0001,max(fwidth(q.x),fwidth(q.y)));
        float detail=1.-smoothstep(.007,.017,px);
        float eye=length(q-vec2(-.127,.005));
        float pupil=1.-smoothstep(.004-.42*px,.004+.42*px,eye);
        float iris=1.-smoothstep(.008-.42*px,.008+.42*px,eye);
        float gill=abs(q.x+.097+22.*q.y*q.y);
        float edge=(1.-smoothstep(.001,.003+.35*px,gill))*(1.-smoothstep(.013,.022,abs(q.y)));
        float band=q.y-.004+1.1*q.x*q.x;
        float line=1.-smoothstep(.001,.005+.32*px,abs(band));
        line*=smoothstep(-.095,-.047,q.x)*(1.-smoothstep(.006,.090,q.x));
        vec3 tint=paint.rgb*(1.+detail*(.64*line*sheen-.33*edge+.66*iris));
        gl_FragColor=vec4(tint*(1.-.96*detail*pupil),paint.a);
        #include <colorspace_fragment>
      }`
  })
  function batch(g){
    const mesh=new T.InstancedMesh(g,material,capacity)
    mesh.frustumCulled=false
    // Equal sorting centres keep the translucent distant pass first.
    mesh.boundingSphere=new T.Sphere(new T.Vector3(),Infinity)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    scene.add(mesh)
    return mesh
  }
  const far=batch(distantHerring(geometry)),near=batch(geometry)
  const batches=[far,near]
  function upload(attribute,count){
    attribute.clearUpdateRanges()
    attribute.addUpdateRange(0,count*attribute.itemSize)
    attribute.needsUpdate=true
  }
  const pose=new T.Object3D(),queue=[]
  const pool=Array.from({length:capacity},()=>({depth:0,matrix:new T.Matrix4(),paint:new T.Color()}))
  const farthestFirst=(a,b)=>b.depth-a.depth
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
  function update(x,y,heading,water,camera,time,bed,banks,sink,hullY=0){
    for(const mesh of batches){
      mesh.count=0
      mesh.visible=false
    }
    const eye=camera.position,below=water-eye.y
    if(below<=0)return
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    // One camera plane for both translucent batches. Split by the
    // nominal 16 px fish so size variation cannot invert their order.
    queue.length=0
    // Use the orbit viewport so adaptive resolution never flips detail.
    const cut=.306*.5*(camera.view?.enabled?camera.view.height:900)*camera.projectionMatrix.elements[5]/16
    const m=camera.matrixWorldInverse.elements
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
      const clear=Math.min(depth-8,hypot(center.x,center.y-hullY,Math.max(0,Math.abs(center.z)-52))-14)
      const alpha=fade(clear,0,5)*fade(below,0,4)
      if(!alpha)continue
      const yaw=heading-angle-Math.atan2(.18*cos(bend),speed)
      for(const f of track.members){
        const beat=f.phase+time*.81
        const side=f.side+.12*sin(beat),along=f.along+.14*cos(beat)
        pose.position.set(center.x+side*cos(yaw)-along*sin(yaw),center.y+f.rise+.1*sin(beat),
          center.z-side*sin(yaw)-along*cos(yaw))
        const dist=eye.distanceTo(pose.position)
        if(dist<=2||dist>=52)continue
        // The school can span both sides of a cliff or a chart boundary.
        const p=pose.position
        const floor=floorAt(x+c*p.x-s*p.z,y-s*p.x-c*p.z,banks,bed)
        const opacity=alpha*fade(floor-(water-p.y),5,10)*fade(dist,2,6)*(1-fade(dist,28,52))
        if(!opacity)continue
        const stroke=f.phase+time*14/f.size
        pose.rotation.set(.12*cos(beat),yaw-.16*cos(beat)+.037*sin(stroke),.13*sin(beat),'YXZ')
        pose.scale.setScalar(f.size)
        const item=pool[queue.length]
        item.depth=-(m[2]*p.x+m[6]*p.y+m[10]*p.z+m[14])
        item.matrix.compose(p,pose.quaternion,pose.scale)
        item.paint.setRGB(stroke,opacity,beat)
        queue.push(item)
        if(queue.length===capacity)break
      }
      if(queue.length===capacity)break
    }
    queue.sort(farthestFirst)
    for(const item of queue){
      const fish=item.depth<cut?near:far
      fish.setMatrixAt(fish.count,item.matrix)
      fish.setColorAt(fish.count++,item.paint)
    }
    for(const fish of batches)if(fish.count){
      fish.visible=true
      upload(fish.instanceMatrix,fish.count)
      upload(fish.instanceColor,fish.count)
    }
  }
  update.hide=()=>{near.visible=far.visible=false}
  return update
}
