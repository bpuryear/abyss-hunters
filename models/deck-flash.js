import * as T from 'three'

// A small, deterministic field shared by the curling edges and the hot centre.
function cloudField(){
  const n=128, data=new Uint8Array(n*n)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let a=x*.13,b=y*.13,value=.5
    for(let weight=.21;weight>.02;weight*=.56){
      value+=weight*Math.sin(a+Math.cos(b*1.3))*Math.cos(b+Math.sin(a*.7))
      const u=a*1.67-b*1.18
      b=b*1.67+a*1.18
      a=u
    }
    data[y*n+x]=255*value
  }
  const map=new T.DataTexture(data,n,n,T.RedFormat)
  map.magFilter=map.minFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}

export function deckFlash(scene){
  const quad=new T.PlaneGeometry()
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{field:{value:cloudField()}},
    vertexShader:`
      varying vec2 st,coord;
      varying vec2 style;
      void main(){
        vec4 eye=modelViewMatrix*instanceMatrix[3];
        eye.xy+=position.xy*instanceMatrix[0].xy;
        gl_Position=projectionMatrix*eye;
        float angle=instanceMatrix[0].z;
        float c=cos(angle),s=sin(angle);
        st=position.xy*2.;
        coord=.5+.35*mat2(c,s,-s,c)*st;
        style=instanceMatrix[1].xy;
      }`,
    fragmentShader:`
      uniform sampler2D field;
      varying vec2 st,coord;
      varying vec2 style;
      void main(){
        float d=length(st);
        float noise=texture2D(field,coord).r-.5;
        float r=max(0.,d+noise*.75);
        float fade=1.-smoothstep(.68,1.,d);
        vec3 rgb;
        float alpha;
        if(style.x>0.){
          float core=1.-smoothstep(.04,.38,r);
          rgb=mix(vec3(1.,.082,.003),vec3(1.,.96,.55),core*core);
          alpha=(1.-smoothstep(.19,.56,r))+.55*pow(max(0.,1.-d),2.);
        }else{
          float shade=.26+.13*st.y+noise*.57;
          rgb=vec3(.97,1.,1.04)*max(.045,shade);
          alpha=1.-smoothstep(.22,.9,r);
        }
        gl_FragColor=vec4(rgb,min(1.,alpha)*fade*style.y);
        #include <colorspace_fragment>
      }`
  })
  // Reuse batches even when scrubbing a replay or changing the selected model.
  const batches=[],origin=new T.Vector3(),batchSize=16
  function batch(){
    const mesh=new T.InstancedMesh(quad,material,batchSize*5)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled=false
    scene.add(mesh)
    batches.push(mesh)
    return mesh
  }
  // Instance columns store billboard dimensions, spin, colour mode and opacity.
  function layer(mesh,x,y,z,width,height,spin,hot,opacity){
    const data=mesh.instanceMatrix.array,i=mesh.count++*16
    data[i]=width
    data[i+1]=height
    data[i+2]=spin
    data[i+4]=hot
    data[i+5]=opacity
    data[i+12]=x
    data[i+13]=y
    data[i+14]=z
  }
  return function update(model,points,age){
    for(const mesh of batches) mesh.visible=false
    if(!model || !points?.length || !Number.isFinite(age) || age<0 || age>=3)return
    model.updateWorldMatrix(true,false)
    const glow=1-T.MathUtils.smoothstep(age,.065,.44)
    const smoke=(.18+.58*T.MathUtils.smoothstep(age,0,.34))*(1-T.MathUtils.smoothstep(age,.6,3))
    const spread=Math.sqrt(age)
    for(let start=0;start<points.length;start+=batchSize){
      const mesh=batches[start/batchSize] || batch()
      mesh.count=0
      for(let i=start;i<Math.min(points.length,start+batchSize);i++){
        const {x,y,z}=origin.fromArray(points[i]).applyMatrix4(model.matrixWorld)
        for(let j=0;j<4;j++){
          const spin=i*1.73+j*2.4+age*.52
          const size=6+spread*(8+j)
          const drift=age*(2+j*1.45)
          layer(mesh,x+drift+Math.cos(spin)*spread*3,y+spread*(1+1.65*j),
            z+drift*.43+Math.sin(spin)*spread*3,size*1.15,size,spin,0,smoke)
        }
        if(glow>0){
          const size=22+spread*14
          layer(mesh,x,y,z,size*1.2,size,i*2.4+age*4,1,glow)
        }
      }
      mesh.instanceMatrix.needsUpdate=true
      mesh.visible=true
    }
  }
}
