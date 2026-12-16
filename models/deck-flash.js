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
  // A shallow four-sided cap lets the centre of the light occupy space.
  // A flat sprite left dark pinholes where it intersected the deck artwork.
  // The rim stays on the original plane and the hull still occludes the back.
  const cap=new T.BufferGeometry()
  cap.setAttribute('position',new T.Float32BufferAttribute([
    -.5,-.5,0, .5,-.5,0, .5,.5,0, -.5,.5,0, 0,0,.085
  ],3))
  cap.setIndex([0,1,4, 1,2,4, 2,3,4, 3,0,4])
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{field:{value:cloudField()}},
    vertexShader:`
      varying vec2 st,coord;
      varying vec3 style;
      void main(){
        vec4 eye=modelViewMatrix*instanceMatrix[3];
        eye.xy+=position.xy*instanceMatrix[0].xy;
        eye.z+=position.z*instanceMatrix[0].y*instanceMatrix[1].x;
        gl_Position=projectionMatrix*eye;
        float angle=instanceMatrix[0].z;
        float c=cos(angle),s=sin(angle);
        st=position.xy*2.;
        coord=.5+.35*mat2(c,s,-s,c)*st;
        style=instanceMatrix[1].xyz;
      }`,
    fragmentShader:`
      uniform sampler2D field;
      varying vec2 st,coord;
      varying vec3 style;
      void main(){
        float d=length(st);
        // Shared coarse folds break up the outlines. A finer pass picks
        // up the ridges without cutting dark holes into the bright centre.
        float folds=texture2D(field,coord).r-.5;
        float detail=texture2D(field,1.-abs(1.-coord.yx*1.94)).r-.5;
        float noise=folds+.26*detail;
        float r=max(0.,d+noise*.63);
        float fade=1.-smoothstep(.65,1.,d);
        vec3 rgb;
        float alpha;
        if(style.x>0.){
          float heat=1.-smoothstep(.06,.48,mix(r,d,.24));
          float flare=1.-smoothstep(.04,.31,r);
          rgb=mix(vec3(1.,.138,.019),vec3(1.,.66,.21),heat);
          rgb=mix(rgb,vec3(1.,.99,.89),flare);
          alpha=(1.-smoothstep(.12,.53,r))+.32*(1.-smoothstep(.08,.92,d));
        }else{
          float edge=smoothstep(.08,.82,r);
          float light=clamp(.37+.35*st.y+.25*edge+noise,0.,1.);
          rgb=mix(vec3(.078,.096,.117),vec3(.69,.60,.49),light*light);
          rgb=mix(rgb,vec3(1.,.34,.08),style.z*(.6+.4*light));
          alpha=1.-smoothstep(.18,.88,r);
        }
        gl_FragColor=vec4(rgb,min(1.,alpha)*fade*style.y);
        #include <colorspace_fragment>
      }`
  })
  // Reuse batches even when scrubbing a replay or changing the selected model.
  const batches=[],origin=new T.Vector3(),batchSize=16
  function batch(){
    const mesh=new T.InstancedMesh(cap,material,batchSize*5)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled=false
    scene.add(mesh)
    batches.push(mesh)
    return mesh
  }
  // Instance columns store billboard dimensions, spin, colour mode, opacity and warmth.
  function layer(mesh,x,y,z,width,height,spin,hot,opacity,warmth=0){
    const data=mesh.instanceMatrix.array,i=mesh.count++*16
    data[i]=width
    data[i+1]=height
    data[i+2]=spin
    data[i+4]=hot
    data[i+5]=opacity
    data[i+6]=warmth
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
        // Fixed phase per emitter keeps the silhouettes distinct on a seek.
        const phase=2.17*i
        const lift=1+.32*Math.sin(i*1.37)
        for(let j=0;j<4;j++){
          const spin=phase+j*2.4+age*.52
          const size=(6+spread*(7+j))*(1+.19*Math.sin(phase+3.7*j))
          const drift=age*(1+j*2.5)
          layer(mesh,x+drift+Math.cos(spin)*spread*4,y+spread*(1+2.55*j)*lift,
            z+drift*.58+Math.sin(spin)*spread*5,size*1.18,size,spin,0,smoke*(.86-j*.1),glow*.68)
        }
        if(glow>0){
          const size=(21+spread*14)*(1+.1*Math.cos(phase))
          layer(mesh,x,y+spread*3.4,z,size*1.17,size*1.08,phase+age*4,1,glow)
        }
      }
      mesh.instanceMatrix.needsUpdate=true
      mesh.visible=true
    }
  }
}
