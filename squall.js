import * as T from 'three'

// One draw for windblown rain. Sample a camera-centred volume of a repeating
// world field. Keeping seeds fixed in scene axes gives parallax during orbits.
export function squall(scene,lensPlane={value:new T.Vector4(0,0,0,0)}){
  const count=8400
  const starts=new Float32Array(count*6),traits=new Float32Array(count*4)
  let seed=1987
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<count;i++){
    const x=random()*52,y=random()*52,z=random()*52,speed=random()
    starts.set([x,y,z,x,y,z],i*6)
    traits.set([speed,0,speed,1],i*4)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(starts,3))
  geometry.setAttribute('traits',new T.BufferAttribute(traits,2))
  const uniforms={lensPlane,clock:{value:0},density:{value:0},eye:{value:new T.Vector3()}}
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms,
    vertexShader:`
      uniform float clock,density;
      uniform vec3 eye;
      uniform vec4 lensPlane;
      attribute vec2 traits;
      varying float opacity,air;
      void main(){
        float rate=.76+traits.x*.43;
        vec3 fall=vec3(5.5,-14.,-2.4)*rate;
        vec3 gust=vec3(2.1*sin(.89*clock),0.,1.6*sin(.67*clock));
        vec3 head=mod(position+fall*clock+gust-eye+26.,52.)-26.;
        float range=length(head);
        // Hide wraps and near-lens streaks. A shared shutter interval makes
        // nearer drops longer on screen under perspective projection.
        float fade=smoothstep(3.5,8.,range)*(1.-smoothstep(16.,25.,range));
        vec3 wind=fall+vec3(1.87*cos(.89*clock),0.,1.07*cos(.67*clock));
        vec3 point=head-wind*traits.y*.027;
        opacity=density*fade*(.15+.21*traits.x)*(1.-.86*traits.y);
        air=lensPlane.w>0.?dot(lensPlane.xyz,point):1.;
        gl_Position=projectionMatrix*viewMatrix*vec4(eye+point,1.);
      }`,
    fragmentShader:`
      varying float opacity,air;
      void main(){ if(air<0.)discard; gl_FragColor=vec4(.82,.9,.94,opacity); }`
  })
  const streaks=new T.LineSegments(geometry,material)
  streaks.name='Squall'
  streaks.frustumCulled=false
  streaks.visible=false
  scene.add(streaks)
  return function update(camera,t,storm,submerged,eco){
    streaks.visible=!submerged && storm>.75
    if(!streaks.visible)return
    uniforms.clock.value=t
    uniforms.eye.value.copy(camera.position)
    uniforms.density.value=T.MathUtils.smoothstep(storm,.75,.95)
    geometry.setDrawRange(0,eco?count:count*2)
  }
}
