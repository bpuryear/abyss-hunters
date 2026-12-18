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
      uniform vec4 seaFrame,lensPlane;
      uniform float t,water,sink,viewportH;
      varying float visibility;
      void main(){
        mat2 world=mat2(seaFrame.z,seaFrame.w,-seaFrame.w,seaFrame.z);
        vec3 eye=vec3(world*cameraPosition.xz+seaFrame.xy,cameraPosition.y-water);
        float scale=fract(position.x*317.);
        vec3 drift=vec3(.085,.037,-.028-.036*scale)*t;
        // A smaller cell gives nearby motes visible motion against the distant
        // haze. Both populations share chart coordinates and a single draw.
        bool closeField=gl_VertexID<824;
        float span=closeField?52.:180.;
        vec3 delta=mod(position*span+drift-eye,span)-.5*span;
        vec2 plane=delta.xy*world;
        vec3 offset=vec3(plane.x,delta.z,plane.y);
        vec4 view=viewMatrix*vec4(cameraPosition+offset,1.);
        gl_Position=projectionMatrix*view;
        float dist=length(delta);
        // Fade completely before the nearest cell face, including on a turn.
        float falloff=closeField?1.-smoothstep(16.,25.,dist):1.-smoothstep(38.,89.,dist);
        visibility=smoothstep(1.5,6.,dist)*falloff*smoothstep(0.,1.8,-eye.z-delta.z)
          *(closeField?.20+.36*scale:.24+.46*scale)*sink;
        float diameter=closeField?.047+.055*scale:.062+.1*scale;
        // Bound apparent size in the view, independent of the adaptive buffer.
        float projected=.5*projectionMatrix[1][1]*diameter/max(1.,-view.z);
        float reference=clamp(1080.*projected,1.45,closeField?5.:8.);
        float pixels=reference*(viewportH/1080.);
        // A subpixel sprite can miss all sample centres while moving. Cover
        // at least two pixels and compensate for the extra area in alpha.
        float footprint=max(2.,pixels);
        float coverage=pixels/footprint;
        visibility*=coverage*coverage;
        if(lensPlane.w>0.&&dot(lensPlane.xyz,offset)>=0.)visibility=0.;
        gl_PointSize=footprint;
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
