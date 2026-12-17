import {Vector3,Vector4} from 'three'

// Deck elevation, half-width, half-length, maximum darkening, local Z offset, optional local X offset.
// These numbers describe the underside of a load in the exported Y-up rig.
const loads={
  atle:['Buoy crane',4,1.39,.81,.54,6.7],
  kondor:['Buoy carriage',2.15,.69,.83,.72,0],
  frosch:['Stores lorry',3.2,1.07,2.31,.8,0],
  piast:['Diving bell',2.6,.93,.93,.72,0],
  clemenceau:['Tracteur',16,1.03,2.16,.81,0],
  ouragan:['Well cradle and landing craft',7,2.26,6.95,.59,0],
  jeanne:['Tracteur et hélicoptère',10.2,1.29,3.24,.7,-.43],
  tourville:['Tracteur et remorque',5.1,1,1.74,.84,0],
  durance:['Swing pallet outboard',6,1.44,1.15,.48,-10],
  gabriel:['Swing the cargo net',6.4,1.54,1.54,.45,9],
  nanuchka:['Lifting fresh stores',2.8,.49,.55,.78,0],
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
  if(id==='kaiser')return hoseShadows(hull.material,parts)
  if(!Object.hasOwn(loads,id))return
  const [label,height,w,h,dark,z,x=0]=loads[id]
  const source=parts.find(o=>(o.userData.fitting??o.name)===label)
  if(!source)throw Error(id+' missing deck animation '+label)
  const material=hull.material
  const lowStop={nanuchka:3.22,piast:4.15}[id]
  const patch=new Vector4(height,w,h,dark)
  const pose=new Vector4()
  const center=new Vector3()
  function sample(){
    const q=source.quaternion
    center.set(x,0,z).applyQuaternion(q).add(source.position)
    // Hoisted loads move vertically. Fade the contact shade as it leaves
    // its low stop. A disabled patch must stay off during viewer scrubs.
    if(lowStop!==undefined&&patch.w>0)patch.w=dark/(1+2*Math.max(0,center.y-lowStop))
    // Local +X in the deck plane. Both animated transforms are rigid.
    pose.set(center.x,center.z,1-2*q.y*q.y,-2*q.w*q.y)
  }
  sample()
  const previous=material.onBeforeCompile
  const key=material.customProgramCacheKey()
  const second=tow[id]
  // Tyre centres in the chassis plane. Mirror both axes for paired wheels.
  const tyres={
    clemenceau:'vec2(1.255,1.39)',ouragan:'vec2(2.12,2.)',
    kondor:'vec2(.539,.586)',frosch:'vec2(.99,1.24)'
  }[id]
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
  return {sample,detail(near){
    patch.w=near?dark:0
    if(near&&lowStop!==undefined)sample()
  }}
}

// Each hoist raises two hose loops over the same spot. Their lowest bend
// hangs 5.1 m below the saddle. Fade the contact shade as the gap opens.
function hoseShadows(material,parts){
  const [port,starboard]=['Port','Starboard'].map(side=>{
    const label=side+' hose saddle'
    const part=parts.find(o=>(o.userData.fitting??o.name)===label)
    if(!part)throw Error('kaiser missing '+label)
    return part.position
  })
  let visible=true
  const weights=new Vector4()
  const attenuation=y=>.55/(1+.48*Math.max(0,y-5.1-7))
  function sample(){
    if(!visible)return
    weights.set(attenuation(port.y),attenuation(starboard.y),starboard.x+1.32,starboard.z)
  }
  sample()
  const previous=material.onBeforeCompile
  const key=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>key+'|hose-shadows'
  material.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer)
    shader.uniforms.hoseShade={value:weights}
    const header='varying vec4 hoseSurface;\n'
    shader.vertexShader=header+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nhoseSurface=vec4(position,normal.y);')
    shader.fragmentShader=header+'uniform vec4 hoseShade;\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',`
        if(hoseSurface.w>.95 && abs(hoseSurface.y-7.)<.12){
          vec2 d=vec2(abs(hoseSurface.x)-hoseShade.z,abs(hoseSurface.z-hoseShade.w)-1.55);
          float shadow=1.-smoothstep(.05,1.32,length(d*vec2(1.35,.78)));
          outgoingLight*=1.-shadow*(hoseSurface.x<0.?hoseShade.x:hoseShade.y);
        }
        #include <opaque_fragment>
      `)
  }
  return {sample,detail(near){
    visible=near
    if(near)sample()
    else weights.set(0,0,0,0)
  }}
}
