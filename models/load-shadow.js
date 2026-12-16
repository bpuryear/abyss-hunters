import {Vector3,Vector4} from 'three'

// Deck elevation, half-width, half-length, maximum darkening, local Z offset, optional local X offset.
// These numbers describe the underside of a load in the exported Y-up rig.
const loads={
  clemenceau:['Tracteur',16,1.03,2.16,.81,0],
  ouragan:['Well cradle and landing craft',7,2.26,6.95,.59,0],
  jeanne:['Tracteur et hélicoptère',10.2,1.29,3.24,.7,-.43],
  tourville:['Tracteur et remorque',5.1,1,1.74,.84,0],
  durance:['Swing pallet outboard',6,1.44,1.15,.48,-10],
  gabriel:['Swing the cargo net',6.4,1.54,1.54,.45,9],
  agosta:['Sail loft trolley',2.035,.53,.53,.9,0],
  redoutable:['Quayside stores derrick',3.25,.65,.5,.56,0,2.71],
  protecteur:['Waist travelling stores',7,1.61,1.19,.44,0],
  stlaurent:['Canvas stores cart',7,1.31,1.66,.76,0],
  tromp:['Stores crane and drum pallet',5,1.13,1.13,.66,-5],
  suffren:['Canot de servitude',4.5,1.12,4.28,.73,.26],
  kortenaer:['Apron tug',4.4,.91,1.69,.84,0]
}

// A rigid tow shares its chassis transform. Keep the space under the
// drawbar clear by shading the second footprint separately.
const tow={
  jeanne:new Vector3(-8.1+.43,1.02,1.66),
  tourville:new Vector3(4.97,.98,1.46)
}

// Shade the receiving surface in model space. No shadow map or extra mesh.
// The source is a rigid bone in the game and a glTF node in the viewer.
export function loadShadow(id,hull,parts){
  if(!Object.hasOwn(loads,id))return
  const [label,height,w,h,dark,z,x=0]=loads[id]
  const source=parts.find(o=>(o.userData.fitting??o.name)===label)
  if(!source)throw Error(id+' missing deck animation '+label)
  const material=hull.material
  const patch=new Vector4(height,w,h,dark)
  const pose=new Vector4()
  const center=new Vector3()
  function sample(){
    const q=source.quaternion
    center.set(x,0,z).applyQuaternion(q).add(source.position)
    // Local +X in the deck plane. Both animated transforms are rigid.
    pose.set(center.x,center.z,1-2*q.y*q.y,-2*q.w*q.y)
  }
  sample()
  const previous=material.onBeforeCompile
  const key=material.customProgramCacheKey()
  const second=tow[id]
  // Tyre centres in the chassis plane. Mirror both axes for paired wheels.
  const tyres=id==='clemenceau'?'vec2(1.255,1.39)':id==='ouragan'?'vec2(2.12,2.)':null
  material.customProgramCacheKey=()=>key+'|load-shadow'+(second?'|tow':'')+(tyres?'|'+id:'')
  material.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer)
    shader.uniforms.loadPatch={value:patch}
    shader.uniforms.loadPose={value:pose}
    if(second)shader.uniforms.towPatch={value:second}
    const header='varying vec4 loadSurface;\n'
    shader.vertexShader=header+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nloadSurface=vec4(position,normal.y);')
    shader.fragmentShader=header+(second?'uniform vec3 towPatch;\n':'')+'uniform vec4 loadPatch,loadPose;\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',`
        if(loadPatch.w>0. && loadSurface.w>.95 && abs(loadSurface.y-loadPatch.x)<.12){
          vec2 offset=loadSurface.xz-loadPose.xy;
          vec2 axis=loadPose.zw;
          vec2 local=vec2(dot(offset,axis),dot(offset,vec2(-axis.y,axis.x)));
          vec2 d=abs(local)-loadPatch.yz;
          float edge=length(max(d,0.))+min(max(d.x,d.y),0.);
          ${second?`
          vec2 trailer=abs(local-vec2(0.,towPatch.x))-towPatch.yz;
          edge=min(edge,length(max(trailer,0.))+min(max(trailer.x,trailer.y),0.));`:''}
          float shade=1.-smoothstep(-.8,.88,edge);
          ${tyres?`
          vec2 tyre=abs(local)-${tyres};
          ${id==='ouragan'?'tyre.y=min(abs(tyre.y),abs(tyre.y-3.));':''}
          float contact=1.-smoothstep(.085,.52,length(tyre*vec2(1.,.8)));
          shade=mix(shade,1.15,contact);`:''}
          outgoingLight*=1.-loadPatch.w*shade;
        }
        #include <opaque_fragment>
      `)
  }
  return {sample,detail(near){patch.w=near?dark:0}}
}
