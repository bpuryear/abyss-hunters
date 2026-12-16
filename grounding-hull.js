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
      // Keep a tapered scuff inside the silhouette. Long strokes survive
      // at patrol distance, chipped edges show through in the close view.
      float stroke=abs(arc)-.77-.055*p.x-.09*(chips-.5);
      float width=.062+.18*strength;
      float shoulder=1.-smoothstep(width,width+.085,abs(stroke));
      float along=min(d.x,min(d.y,d.z));
      float contact=smoothstep(0.,.08,strength)*
        (1.-smoothstep(.018,.069,along-.11*strength));
      float cut=worn*pow(strength,.31)*(.38+.62*chips)+.49*grain+.12*flecks;
      float edge=smoothstep(.57,.73,cut)*smoothstep(0.,.11,worn*strength*3.);
      vec3 exposed=mix(vec3(.094,.048,.024),vec3(.48,.50,.47),smoothstep(.61,.91,cut));
      float ridge=shoulder*contact*smoothstep(.28,.66,grain+.26*chips);
      vec3 scuff=mix(vec3(.18,.105,.063),vec3(.63,.66,.62),smoothstep(.24,.76,grain));
      vec3 paint=mix(diffuseColor.rgb,exposed,edge);
      diffuseColor.rgb=mix(paint,scuff,ridge*(.52+.42*strength));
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
  // The hull is an unindexed triangle soup. Several corners share the
  // same position and normal, but hard edges must remain distinct.
  const pos=position.array,nor=normal.array
  const patches=[]
  function patch(bay){
    const seen=new Map(),indices=[],rest=[],copies=[]
    for(let i=0;i<pos.length;i+=3){
      const y=pos[i+1]
      if(y>=0)continue
      const z=pos[i+2]/L-.019*pos[i]/R
      if(Math.abs((z-(1-bay)*.27)/.105)>=1)continue
      // The numeric key is only a lookup hint. Check every component
      // before reusing a result, including the sign of zero in normals.
      const key=pos[i]+y*7+pos[i+2]*53
      const j=seen.get(key)
      if(j!==undefined&&pos[i]===pos[j]&&y===pos[j+1]&&pos[i+2]===pos[j+2]&&
        Object.is(nor[i],nor[j])&&Object.is(nor[i+1],nor[j+1])&&Object.is(nor[i+2],nor[j+2])){
        copies.push(j,i)
      }else{
        seen.set(key,i)
        indices.push(i)
        rest.push(y,nor[i],nor[i+1],nor[i+2])
      }
    }
    return {indices:new Uint32Array(indices),rest:new Float32Array(rest),copies:new Uint32Array(copies)}
  }
  function deform(bay,amount){
    // The three intervals are disjoint and X/Z never change. A new
    // interval can still read its rest pose after other bays have moved.
    const {indices,rest,copies}=patches[bay]??=patch(bay)
    for(let k=0;k<indices.length;k++){
      const i=indices[k],j=4*k,y=rest[j]
      if(!amount){
        pos[i+1]=y
        normal.setXYZ(i/3,rest[j+1],rest[j+2],rest[j+3])
        continue
      }
      const z=pos[i+2]/L-.019*pos[i]/R
      const t=(z-(1-bay)*.27)/.105
      const h=Math.min(1,-y/R),w=h*h*(3-2*h),u=1-t*t
      const lift=R*amount*u*u
      pos[i+1]=y+lift*w
      // Inverse transpose of the vertical displacement gradient.
      const slope=-4*t*u*w*R*amount/.105
      const ny=rest[j+2]/(1-lift*6*h*(1-h)/R)
      const nx=rest[j+1]+ny*slope*.019/R,nz=rest[j+3]-ny*slope/L
      const inv=1/Math.hypot(nx,ny,nz)
      normal.setXYZ(i/3,nx*inv,ny*inv,nz*inv)
    }
    for(let k=0;k<copies.length;k+=2){
      const j=copies[k],i=copies[k+1]
      pos[i+1]=pos[j+1]
      normal.setXYZ(i/3,nor[j],nor[j+1],nor[j+2])
    }
  }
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
      if(dent[i]===amount)continue
      dent[i]=amount
      deform(i,amount)
      changed=true
    }
    if(changed)position.needsUpdate=normal.needsUpdate=true
  }
}
