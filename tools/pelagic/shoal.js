import * as T from 'three'
import baked from '../../models/shoal.json' with {type:'json'}
import {decode,unpack} from '../../models/packed.js'

// Two loose streams of the patrol herring, following their own paths. The camera
// can leave them behind. Render the whole group with one instanced draw.
export function herring(scene){
  const fish=unpack(baked,decode(baked.data).buffer)
  const phase={value:0}
  const material=new T.ShaderMaterial({
    uniforms:{phase},vertexColors:true,transparent:true,depthWrite:false,
    vertexShader:`
      uniform float phase;
      varying vec4 paint;
      void main(){
        vec3 p=position;
        float beat=phase*10.+instanceMatrix[3].x*4.;
        p.x+=.018*pow(smoothstep(-.06,.155,p.z),2.)*sin(beat-p.z*10.);
        vec4 pos=instanceMatrix*vec4(p,1.);
        float d=distance(pos.xyz,cameraPosition);
        float value=.39+.42*max(0.,(mat3(instanceMatrix)*normal).y)+.13*sin(beat*.36);
        float alpha=.76*smoothstep(3.,9.,d)*(1.-smoothstep(16.,34.,d));
        paint=vec4(mix(color*value*vec3(.35,.79,.93),vec3(.01,.11,.16),.46),alpha);
        gl_Position=projectionMatrix*viewMatrix*pos;
      }`,
    fragmentShader:`
      varying vec4 paint;
      void main(){
        gl_FragColor=paint;
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const group=new T.InstancedMesh(fish,material,126)
  group.frustumCulled=false
  group.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const pos=new T.Object3D()
  scene.add(group)
  let seed=7321
  const random=()=>(seed=seed*16807%2147483647)/2147483647
  const members=Array.from({length:group.count},(_,i)=>({
    x:(random()+random()-1)*2.8,y:(random()+random()-1)*1.05,z:(random()+random()-1)*6.7,
    phase:random()*6.28,scale:.7+.3*random(),bank:i<86?0:1
  }))
  const frustum=new T.Frustum(),projection=new T.Matrix4()
  // Radius includes the full tail stroke and margin for the largest instance.
  fish.computeBoundingSphere()
  const bound=new T.Sphere(new T.Vector3(),fish.boundingSphere.center.length()+fish.boundingSphere.radius+.025)
  return (time,station,camera)=>{
    group.visible=station===0||station===3
    if(!group.visible)return
    phase.value=time
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    group.count=0
    for(const m of members){
      const a=time*.051+m.phase*.028
      const x=6+8*Math.cos(a)+m.x
      const z=-9.5-12*Math.sin(a)+m.z+m.bank*17
      const y=-2.7+.19*m.z+m.y+.22*Math.sin(time*.46+m.phase)+m.bank*6
      bound.center.set(x,y,z)
      if(!frustum.intersectsSphere(bound))continue
      pos.position.copy(bound.center)
      pos.rotation.set(.04*Math.cos(time*.46+m.phase),Math.atan2(8*Math.sin(a),12*Math.cos(a)),.1*Math.sin(time+m.phase),'YXZ')
      pos.scale.setScalar(m.scale)
      pos.updateMatrix()
      group.setMatrixAt(group.count++,pos.matrix)
    }
    group.instanceMatrix.needsUpdate=true
  }
}
