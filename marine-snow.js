import * as T from 'three'

// A sparse, periodic field in chart coordinates. Wrap relative to the camera
// outside the visible volume, so a change of speed never resets the drift.
export function marineSnow(uniforms){
  const samples=new Float32Array(3500*3)
  let seed=56
  for(let i=0;i<samples.length;i++)samples[i]=(seed=seed*16807%2147483647)/2147483647
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(samples,3))
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      uniform vec4 seaFrame;
      uniform float t,water,sink,viewportH;
      varying float visibility;
      void main(){
        mat2 world=mat2(seaFrame.z,seaFrame.w,-seaFrame.w,seaFrame.z);
        vec3 eye=vec3(world*cameraPosition.xz+seaFrame.xy,cameraPosition.y-water);
        float scale=fract(position.x*317.);
        vec3 drift=vec3(.085,.037,-.028-.036*scale)*t;
        vec3 delta=mod(position*180.+drift-eye,180.)-90.;
        vec2 plane=delta.xy*world;
        vec3 offset=vec3(plane.x,delta.z,plane.y);
        vec4 view=viewMatrix*vec4(cameraPosition+offset,1.);
        gl_Position=projectionMatrix*view;
        float dist=length(delta);
        visibility=smoothstep(1.,6.,dist)*(1.-smoothstep(38.,89.,dist))
          *smoothstep(0.,1.8,-eye.z-delta.z)*(.24+.46*scale)*sink;
        gl_PointSize=clamp(viewportH*(.054+.086*scale)/max(1.,-view.z),1.1,8.);
      }`,
    fragmentShader:`
      varying float visibility;
      void main(){
        vec2 uv=2.*gl_PointCoord-1.;
        float core=max(0.,1.-dot(uv,uv));
        gl_FragColor=vec4(.67,.88,.9,visibility*core*core);
      }`
  })
  const cloud=new T.Points(geometry,material)
  cloud.frustumCulled=false
  return cloud
}
