import * as T from 'three'
import {vesselFor} from './regions.js'

// One draw for a short-lived cloud of disturbed water and suspended particles.
// Seeds repeat only after the oldest releases have faded out of the trail.
export function submergedWash(scene,history){
  const path=Array.from({length:9},()=>new T.Vector4())
  const axis=Array.from({length:9},()=>new T.Vector2())
  const uniforms={path:{value:path},axis:{value:axis},clock:{value:0},firstAge:{value:0},
    duration:{value:0},heightPx:{value:0},beam:{value:0},surface:{value:0}}
  const samples=new Float32Array(1400*3)
  let seed=2189
  for(let i=0;i<samples.length;i++)samples[i]=(seed=seed*16807%2147483647)/2147483647
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(samples,3))
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      uniform vec4 path[9];
      uniform vec2 axis[9];
      uniform float clock,firstAge,duration,heightPx,beam,surface;
      varying vec3 tint;
      void main(){
        float age=mod(position.x*8.+clock,8.);
        // Avoid projecting large, transparent sprites during startup, on a
        // stop or after their last visible frame. Keep the history intact.
        gl_Position=vec4(2.,2.,2.,1.);
        gl_PointSize=1.;
        tint=vec3(0.);
        if(age<=0.||age>=min(duration,6.8))return;
        float sampleAt=age<firstAge ? age/max(firstAge,.00001) : 1.+age-firstAge;
        int k=int(min(7.,floor(sampleAt)));
        float f=clamp(sampleAt-float(k),0.,1.);
        vec4 source=mix(path[k],path[k+1],f);
        if(source.w<=0.)return;
        vec2 aft=mix(axis[k],axis[k+1],f);

        // Keep the rolling motion in chart space. The viewing angle affects
        // light, never particle positions.
        float seed=position.y*6.283185;
        float swirl=seed+2.3*log(1.+age*2.)+.4*sin(seed*4.+age);
        float width=beam*(.14+.07*age)*sqrt(position.z);
        vec3 p=source.xyz;
        p.xz+=aft*(1.-exp(-age*.76))*(1.5+source.w*4.5);
        p.xz+=vec2(aft.y,-aft.x)*width*cos(swirl);
        p.y+=width*sin(swirl)*.83+.17*age;
        vec4 view=viewMatrix*vec4(p,1.);
        float range=length(view.xyz);
        if(range<=.8||range>=260.||p.y>=surface||view.z>=0.)return;
        gl_Position=projectionMatrix*view;
        float fade=(1.-smoothstep(115.,260.,range))*smoothstep(0.,2.,surface-p.y);
        // An aft orbit can pass through older releases. Fade before near
        // clipping and bound the sprite relative to the active resolution.
        fade*=smoothstep(.8,4.,range);
        fade*=smoothstep(0.,.20,duration-age)*smoothstep(0.,.07,age);
        fade*=1.-smoothstep(1.,6.8,age);
        float speck=step(.30,fract(position.z*133.));
        float size=mix(1.05+age*.55,.06+.10*position.z,speck);
        float px=.5*projectionMatrix[1][1]*size*heightPx/max(1.,-view.z);
        gl_PointSize=clamp(px,2.,max(2.,heightPx*.09));
        float cover=min(1.,px/gl_PointSize);
        // At a distance the thin side view loses contact with the hull.
        // Increase contrast only for young, under-resolved wisps. A camera
        // looking down the trail already sees many layers of particles.
        float alignment=abs(dot((cameraPosition-p).xz,aft))/range;
        float fresh=1.-smoothstep(.28,3.7,age);
        float side=1.-smoothstep(.34,.72,alignment);
        float light=fresh*side*smoothstep(60.,115.,range);
        float opacity=mix(.08+.062*light,.54+.26*light,speck);
        tint=vec3(speck,fade*source.w*opacity*cover*cover,light);
      }`,
    fragmentShader:`
      varying vec3 tint;
      void main(){
        vec2 v=2.*gl_PointCoord-1.;
        float a=max(0.,1.-dot(v,v));
        vec3 water=mix(vec3(.22,.48,.56),vec3(.34,.63,.68),tint.z);
        vec3 hue=mix(water,vec3(.64,.86,.89),tint.x);
        gl_FragColor=vec4(hue,tint.y*a*a);
      }`
  })
  const cloud=new T.Points(geometry,material)
  cloud.name='Sable submerged wash'
  cloud.visible=cloud.frustumCulled=false
  scene.add(cloud)

  function update(s,now,enabled,height,lift){
    cloud.visible=false
    if(!enabled||!history.length)return
    const hull=vesselFor(s.battle?.c,'Sable')
    const stern=(hull?.length??105)*.5
    const heading=s.heading*Math.PI/180,c=Math.cos(heading),d=Math.sin(heading)
    function strength(v){
      return T.MathUtils.smoothstep(v.speed,1,17)*T.MathUtils.smoothstep(v.depth,2,8)
    }
    // The rendered hull origin can sit above its collision centre. Apply
    // the same model offset at each release, even while crossing a depth band.
    path[0].set(0,lift?.(s.depth)??0,stern,strength(s))
    axis[0].set(0,1)
    let count=0,active=path[0].w>0
    for(let i=history.length-1;i>=0&&count<8;i--){
      const h=history[i],age=now-h.time
      if(age<=0)continue
      if(age>8)break
      if(!count)uniforms.firstAge.value=age
      const dx=h.x-s.x,dz=s.y-h.y
      const x=-Math.sin(h.angle-heading),z=Math.cos(h.angle-heading)
      count++
      axis[count].set(x,z)
      path[count].set(dx*c+dz*d+stern*x,s.depth-h.depth+(lift?.(h.depth,h)??0),dz*c-dx*d+stern*z,strength(h))
      active||=path[count].w>0
      uniforms.duration.value=age
    }
    if(!active||!count)return
    for(let i=count+1;i<path.length;i++){
      path[i].copy(path[count])
      axis[i].copy(axis[count])
    }
    // Wrap before uploading to the float uniform so long sessions retain
    // sub-frame precision. History and its timestamps remain absolute.
    uniforms.clock.value=now%8
    uniforms.heightPx.value=height
    uniforms.beam.value=hull?.beam??10
    uniforms.surface.value=s.depth+2.3
    cloud.visible=true
  }
  return {update,reset(){cloud.visible=false}}
}
