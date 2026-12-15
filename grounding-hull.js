import {Vector3,Vector2} from 'three'

// Local metres, stern to bow. A raked groove across the underside leaves
// different streaks on each flank. Keep the abrasion after the leak closes.
const wear=`
  if(any(greaterThan(keelWear,vec3(0.))) && yardPos.y<0.){
    vec3 p=yardPos/keelSize.y;
    float z=yardPos.z/keelSize.x-.019*p.x;
    vec3 d=abs(z-vec3(.27,0.,-.27));
    float strength=dot(keelWear,1.-smoothstep(vec3(.035),vec3(.135),d));
    if(strength>0.){
      float arc=atan(p.x,-p.y);
      vec2 st=vec2(yardPos.z,arc*keelSize.y);
      float grain=yardNoise(st*vec2(.62,5.7)+.35*coating);
      float chips=yardNoise(st*vec2(.75,2.4));
      float worn=1.-smoothstep(.55,1.39,abs(arc-.12)+.34*(chips-.5));
      float cut=worn*pow(strength,.31)*(.38+.62*chips)+.49*grain+.12*flecks;
      float edge=smoothstep(.57,.73,cut)*smoothstep(0.,.11,worn*strength*3.);
      vec3 exposed=mix(vec3(.094,.048,.024),vec3(.48,.50,.47),smoothstep(.61,.91,cut));
      diffuseColor.rgb=mix(diffuseColor.rgb,exposed,edge);
    }
  }
`

export function installGrounding(model,unit){
  const {geometry,material}=model.children[0]
  const L=unit.length,R=unit.beam/2
  const marks=new Vector3(),size=new Vector2(L,R)
  const previous=material.onBeforeCompile,key=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>key+'|grounding'
  material.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer)
    shader.uniforms.keelWear={value:marks}
    shader.uniforms.keelSize={value:size}
    shader.fragmentShader='uniform vec3 keelWear; uniform vec2 keelSize;\n'+shader.fragmentShader
      .replace('diffuseColor.rgb=max(vec3(0.),yPaint);','$&'+wear)
  }
  material.needsUpdate=true
  const {position,normal}=geometry.attributes
  let base,normals
  const dent=[0,0,0]
  return function update(records,now){
    marks.set(0,0,0)
    let changed=false
    for(let i=0;i<3;i++){
      const hit=records?.find(h=>h.bay===i)
      // Ease each new increment over the same second as the rendered pose.
      // A brief elastic response decays to the permanent shape by tick end.
      const age=hit?Math.min(1,Math.max(0,now-(hit.changed??hit.time))):1
      const prior=hit?.previous??0,delta=(hit?.severity??0)-prior
      const severity=prior+delta*age*age*(3-2*age)
      marks.setComponent(i,severity)
      const flex=.13*delta*(1-age)**2*Math.sin(Math.PI*age)
      const amount=Math.max(0,severity-.30)*.35+flex
      if(dent[i]!==amount)changed=true
      dent[i]=amount
    }
    if(!changed)return
    // Always deform from rest, including after seeking or reusing the model.
    base??=position.array.slice()
    normals??=normal.array.slice()
    position.array.set(base)
    normal.array.set(normals)
    for(let i=0;i<base.length;i+=3){
      const y=base[i+1]
      if(y>=0)continue
      const z=base[i+2]/L-.019*base[i]/R
      const bay=Math.round(1-z/.27)
      if(!dent[bay])continue
      const t=(z-(1-bay)*.27)/.105
      if(Math.abs(t)>=1)continue
      const h=Math.min(1,-y/R),w=h*h*(3-2*h),u=1-t*t
      const lift=R*dent[bay]*u*u
      position.array[i+1]+=lift*w
      // Inverse transpose of the vertical displacement gradient.
      const slope=-4*t*u*w*R*dent[bay]/.105
      const ny=normals[i+1]/(1-lift*6*h*(1-h)/R)
      const nx=normals[i]+ny*slope*.019/R,nz=normals[i+2]-ny*slope/L
      const inv=1/Math.hypot(nx,ny,nz)
      normal.setXYZ(i/3,nx*inv,ny*inv,nz*inv)
    }
    position.needsUpdate=normal.needsUpdate=true
  }
}
