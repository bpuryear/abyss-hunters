import * as T from 'three'

// Mouth height, distance forward of centre and half-width, in Blender metres.
export const funnels={
  cavour:[[22.16,15,3.32],[22.16,-15,3.32]],
  courbet:[[23.29,18,2.73],[23.29,10.5,2.73],[21.29,-18,2.73]],
  tegetthoff:[[22.64,5,2.37],[22.64,-5,2.37]]
}
const count=20
export const plumeTriangles=id=>(funnels[id]?.length??0)*count*2

// One transparent batch. The ship clock is the only animation input, so
// seeking or restoring the patrol does not leave old particles in the scene.
export function installFunnels(root,id){
  const mouths=funnels[id]
  if(!mouths)return
  const origin=[],corners=[],index=[]
  for(const [j,[height,forward,radius]] of mouths.entries()){
    for(let i=0;i<count;i++){
      const a=origin.length/3
      for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        origin.push(0,height,-forward)
        corners.push(x,y,(i+.37*j)/count,radius)
      }
      index.push(a,a+1,a+2,a,a+2,a+3)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(origin,3))
  g.setAttribute('puff',new T.Float32BufferAttribute(corners,4))
  g.setIndex(index)
  g.computeBoundingSphere()
  g.boundingSphere.radius+=100
  const time={value:0}
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time},
    vertexShader:`
      uniform float time;
      attribute vec4 puff;
      varying vec2 uvSmoke, offset;
      varying float strength;
      void main(){
        float age=fract(puff.z+time/6.);
        float seed=193.1*puff.z+.43*position.z;
        float wobble=seed+age*7.;
        float width=puff.w*.79+age*(11.+1.6*sin(seed));
        // Rise quickly before curling aft. Drift is local to the model.
        vec3 p=position+vec3(age*(6.+3.8*sin(wobble)),
            21.*age/(age+.58)+age*(6.+3.5*cos(wobble)),
            age*(32.+41.*age+2.*sin(seed)));
        vec4 eye=modelViewMatrix*vec4(p,1.);
        float fade=isOrthographic?1.:
            smoothstep(4.,20.,-eye.z)*(1.-smoothstep(415.,640.,-eye.z));
        strength=fade*smoothstep(0.,.041,age)*(1.-smoothstep(.04,1.,age))*
            (.32+.07*sin(seed));
        uvSmoke=puff.xy;
        offset=vec2(seed,age*1.8);
        eye.xy+=width*puff.xy;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec2 uvSmoke, offset;
      varying float strength;
      float hash(vec2 p){
        vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      float noise2d(vec2 p){
        vec2 a=floor(p), t=fract(p);
        t=t*t*(3.-2.*t);
        return mix(mix(hash(a),hash(a+vec2(1,0)),t.x),
                   mix(hash(a+vec2(0,1)),hash(a+vec2(1,1)),t.x),t.y);
      }
      void main(){
        float d=dot(uvSmoke,uvSmoke);
        if(d>=1. || strength<.002)discard;
        vec2 v=uvSmoke*2.4+offset;
        float n=.68*noise2d(v)+.32*noise2d(v*3.2);
        float alpha=(1.-smoothstep(.0,.73+.27*n,d))*strength*(.25+1.4*n);
        vec3 ash=mix(vec3(.074,.080,.093),vec3(.35,.348,.33),
                     clamp(.54*n+.27*uvSmoke.y,0.,1.));
        gl_FragColor=vec4(ash,alpha);
      }`
  })
  const mesh=new T.Mesh(g,material)
  mesh.name='Funnel smoke'
  mesh.userData.fitting=true
  root.add(mesh)
  root.geometry?.addEventListener('dispose',()=>{g.dispose();material.dispose()})
  return {sample(t){time.value=t%6},detail(near){mesh.visible=near}}
}
