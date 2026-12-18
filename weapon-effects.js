import * as T from 'three'
import {impactSeconds} from './weapon-track.js'

// One batch of camera-facing drops, bubbles and vapour. Sample the clock and
// trajectory directly so switching views or reloading needs no particle history.
export function weaponEffects(scene){
  const geometry=new T.InstancedBufferGeometry()
  const plane=new T.PlaneGeometry()
  geometry.setIndex(plane.index)
  geometry.setAttribute('position',plane.attributes.position)
  function attribute(name){
    const buffer=new T.InstancedBufferAttribute(new Float32Array(512*4),4)
    geometry.setAttribute(name,buffer.setUsage(T.DynamicDrawUsage))
    return buffer
  }
  const center=attribute('centerSize'), color=attribute('rgba')
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 centerSize,rgba;
      varying vec2 uvDisk;
      varying vec4 tint;
      varying float bubble;
      void main(){
        vec4 p=modelViewMatrix*vec4(centerSize.xyz,1.);
        tint=rgba;
        tint.a*=smoothstep(.3,3.,-p.z);
        bubble=step(centerSize.w,0.);
        uvDisk=position.xy*2.;
        p.xy+=position.xy*abs(centerSize.w);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 uvDisk;
      varying vec4 tint;
      varying float bubble;
      void main(){
        float r=dot(uvDisk,uvDisk);
        if(r>1.) discard;
        float edge=1.-smoothstep(.03,1.,r);
        float rim=smoothstep(.16,.68,r)*(1.-smoothstep(.68,1.,r));
        vec2 glint=uvDisk-vec2(-.32,.47);
        float opacity=mix(edge*edge,.19*edge+.68*rim+exp(-30.*dot(glint,glint)),bubble);
        gl_FragColor=vec4(tint.rgb,tint.a*opacity);
        #include <colorspace_fragment>
      }`
  })
  const particles=new T.Mesh(geometry,material)
  const light=new T.PointLight(0xffac55,0,95,1.7)
  particles.frustumCulled=false
  particles.visible=light.visible=false
  scene.add(particles,light)

  const mist=[.74,.89,1],foam=[.9,.98,1],ice=[.25,.86,1]
  const amber=[1,.23,.025],hot=[1,.87,.54],ash=[.06,.047,.045]
  const tail=new T.Vector3()
  let count
  // Negative diameters select the thin bubble rim.
  function puff(x,y,z,size,rgb,alpha){
    if(alpha<=0)return
    center.setXYZW(count,x,y,z,size)
    color.setXYZW(count++,rgb[0],rgb[1],rgb[2],alpha)
  }
  // A crown of ballistic jets and a spreading foam front around the entry hole.
  function splash(t,level,scale,n,ox=0,oz=0){
    if(t<0||t>=5)return
    const fade=1-t/5
    for(let i=0;i<n;i++){
      const a=i*2.4, speed=6+i%11
      const r=(2+t*speed)*scale
      const h=(t*(14+i%19)-4.9*t*t)*scale
      if(h>0){
        const x=r*Math.cos(a),z=r*Math.sin(a)
        puff(ox+x,level+h,oz+z,(3+i%6)*scale,mist,fade*.82)
        puff(ox+.73*x,level+.68*h,oz+.73*z,12*scale,foam,fade*.48)
        puff(ox+1.15*x,level+1.12*h,oz+1.15*z,1.6*scale,foam,fade)
      }
      const radius=(4+18*t+i%4)*scale
      puff(ox+radius*Math.cos(a),level+.55,oz+radius*Math.sin(a),(6+3*t)*scale,foam,fade*.72)
    }
  }

  return function update(track,position,water,height,rotation){
    particles.visible=light.visible=false
    if(!track?.visible)return
    const {elapsed,age,impact,depth}=track
    const vls=track.type==='vls', n=height<540?48:80
    count=0
    particles.position.copy(position)
    // Work in navigation axes, with north along local -Z.
    particles.rotation.y=rotation.y+T.MathUtils.degToRad(track.heading)
    const level=water-position.y
    if(impact){
      if(age>=impactSeconds)return
      const deep=depth>10, fade=1-age/impactSeconds
      const flash=Math.exp(-age*3)
      light.position.copy(position)
      light.position.y+=deep?4:level+8
      light.color.setHex(deep?0x69ecff:0xff9e43)
      light.intensity=flash*5300
      light.visible=true
      if(!deep)splash(age,level,vls?.65:1,n)
      // The submerged pressure front expands into a buoyant bubble cloud.
      // Above water a short-lived fireball gives way to dark billows.
      for(let i=0;i<n;i++){
        const a=i*2.4, u=(i+.5)/n
        const r=(1-Math.exp(-age*2.5))*(10+i%16)
        const x=r*Math.cos(a),z=r*Math.sin(a)
        if(deep){
          const y=Math.min(level-.6,(u-.5)*2*r+age*(2+i%5))
          puff(x,y,z,-(1+i%4),foam,fade)
          puff(.65*x,y,.65*z,12+age,ice,.5*fade)
          puff(x*1.6,y,z*1.6,7,mist,flash)
        }else{
          const h=level+3+age*(4+u*9)
          puff(x*.56+age*3,h,z*.56,13+age*4,ash,fade*.38)
          puff(x,h,z,14+10*u,i%4?amber:hot,Math.exp(-age*(vls?1.1:2)))
        }
      }
      puff(0,deep?0:level+7,0,70,deep?ice:hot,flash)
    }else{
      const air=vls&&depth<0
      if(vls)splash(elapsed-track.breach,level,.33,n,track.from.x-track.x,track.y-track.from.y)
      tail.set(0,0,3.42).applyEuler(rotation).applyAxisAngle(T.Object3D.DEFAULT_UP,-particles.rotation.y)
      // Fixed emission intervals keep individual bubbles attached to the wake.
      // Concentrate the same budget behind the incoming screw. At broadside
      // the first few metres should overlap before breaking into bubbles.
      const incoming=!vls&&track.incoming===true
      const dt=(air?.54:incoming?1.8:2.2)/n
      const fade=track.fade??1
      for(let i=n-1;i>=0;i--){
        const tick=Math.floor(elapsed/dt)-i
        if(tick<0)continue
        // Stop emitting on contact, leaving a short remnant. Use the screw
        // orientation at emission so older bubbles don't swing through a turn.
        if(track.wakeOnly&&tick*dt>track.emissionEnd)continue
        const p=track.sample(tick*dt,incoming?3.42:0), u=(elapsed/dt-tick)/n
        const a=tick*2.4, spread=incoming?.055+u*u*(1.1+.45*Math.sin(tick*5)):.11+u*(air?2:.98)
        const x=p.x-track.x+(incoming?0:tail.x)+Math.cos(a)*spread
        const z=track.y-p.y+(incoming?0:tail.z)+Math.sin(a)*spread
        const y=depth-p.depth+(incoming?0:tail.y)+u*(air?.8:1.9)
        if(air&&p.depth<0){
          puff(x,y,z,1.2+u*7,mist,.37*(1-u))
        }else{
          if(incoming)puff(x,y,z,1.02+u*1.65,mist,(.09+.14*(1-u)**3)*(1-u)*fade)
          else puff(x,y,z,1+u*2,ice,.18*(1-u))
          puff(x,y,z,-(.07+tick%7*.041),foam,.9*(1-u)*fade)
        }
      }
      if(air){
        for(let i=23;i>=0;i--){
          const k=1+i*.076
          puff(tail.x*k,tail.y*k,tail.z*k,1.3-i*.046,i>6?amber:hot,1-i/24)
        }
        puff(tail.x,tail.y,tail.z,3.7,amber,.48)
      }
    }
    geometry.instanceCount=count
    center.needsUpdate=color.needsUpdate=true
    particles.visible=count>0
  }
}
