import {inner,outer,extraSea} from './rough-water.js'

// Single wave table for the renderer and the analytic hull probes.
export const swell=[
  // Angular frequencies follow sqrt(9.81 * |k|), rounded to 0.001 rad/s.
  // Long cross-swell under shorter groups travelling on related bearings.
  // A 145 m, 9.6 s swell lifts long hulls without increasing the sum of amplitudes.
  [.038,.021,.23,.653],
  [.063,.039,.24,.853],
  [.141,.028,.30,1.188],
  [.173,.074,.27,1.359],
  [.102,.196,.24,1.472],
  [-.073,.287,.19,1.704],
  [.456,.254,.125,2.263],
  [-.412,.615,.081,2.695],
  [.74,-1.17,.044,3.685]
]
const sinc=x=>Math.abs(x)<1e-6 ? 1-x*x/6 : Math.sin(x)/x

// Normalized first moment of sin(q*s) on -1 <= s <= 1. Use the
// power series near zero to avoid cancelling nearly equal terms.
const moment=q=>Math.abs(q)<.001 ? q*(1/3-q*q/30) : (sinc(q)-Math.cos(q))/q

// Continuous least-squares fit over the rectangular waterplane. For
// half-width a and transverse wavenumber k, mean(x*sin(k*x)) is
// a*moment(k*a), and mean(x*x) is a*a/3. Integrate both axes separately.
// No fixed probe spacing, so even short chop cannot alias into hull tilt.
export function floatPose(x,z,yaw,length,beam,t,storm,depth=0){
  const cs=Math.cos(yaw),sn=Math.sin(yaw)
  const width=.4*beam,span=.44*length
  let mean=0,across=0,along=0
  for(const [kx,kz,amplitude,omega] of swell){
    const u=width*(kx*cs-kz*sn),v=span*(kx*sn+kz*cs)
    const sx=sinc(u),sz=sinc(v)
    // Linear deep-water orbital decay. Short ripples disappear first.
    // Depth is the simulation datum in metres, independent of camera pose.
    const weight=depth>0?amplitude*Math.exp(-Math.hypot(kx,kz)*depth):amplitude
    const phase=kx*x+kz*z+omega*t
    const slope=weight*Math.cos(phase)
    mean+=weight*Math.sin(phase)*sx*sz
    across+=slope*moment(u)*sz
    along+=slope*sx*moment(v)
  }
  // In Three YXZ, +pitch raises the bow (local -Z) and +roll lifts +X.
  // Keep angular compliance and limits independent of frame history.
  const sea=1+2*storm
  return {
    heave:mean*sea,
    pitch:.105*Math.tanh(-.65*3*along*sea/(span*.105)),
    roll:.19*Math.tanh(.48*3*across*sea/(width*.19))
  }
}

// The eye may be under a crest even above mean sea level. Interpolate the
// displaced triangle in ocean.js, since Economy can span several short waves.
export function eyeWave(eye,origin,frame,t,stormAt,segments,regional){
  function coordinate(i){
    const v=Math.fround(2*i/segments-1)
    return v*(102+1900*Math.abs(v)**7+(regional&&Math.abs(v)>.999?74000:0))
  }
  function cell(p){
    let lo=0,hi=segments
    while(hi-lo>1){
      const mid=(lo+hi)>>1
      if(coordinate(mid)<=p)lo=mid
      else hi=mid
    }
    const a=coordinate(lo),b=coordinate(hi)
    return [a,b,(p-a)/(b-a)]
  }
  function height(dx,dz){
    // The extended outer row on regional charts lies flat.
    if(regional&&Math.max(Math.abs(dx),Math.abs(dz))>2002)return 0
    const x=origin.x+dx,z=origin.z+dz
    const east=frame.x+frame.z*x-frame.w*z,south=frame.y+frame.w*x+frame.z*z
    let h=0
    for(const [kx,kz,a,w] of swell)h+=a*Math.sin(kx*east+kz*south+w*t)
    return h*(1+2*stormAt(-south))
  }
  const [x0,x1,u]=cell(eye.x-origin.x),[z0,z1,v]=cell(eye.z-origin.z)
  if(u<0||u>1||v<0||v>1)return 0
  // PlaneGeometry joins the lower left and upper right in increasing X,Z.
  return (1-Math.max(u,v))*height(x0,z0)+Math.min(u,v)*height(x1,z1)
    +Math.abs(u-v)*(u>v?height(x1,z0):height(x0,z1))
}

// Height, local X and Z slopes, and a band-limited crest curvature proxy.
// The hull frame maps chart north to -Z.
export const seaShader=`
uniform vec4 seaFrame;
uniform vec2 front;
float seaBand(vec2 v){
 return front.y*(1.-smoothstep(${inner}.,${outer}.,abs(v.y+front.x)));
}
vec2 worldWater(vec2 point){
 return seaFrame.xy+mat2(seaFrame.z,seaFrame.w,-seaFrame.w,seaFrame.z)*point;
}
vec4 wave(vec2 v,vec2 k,float a,float w){
 float phase=dot(v,k)+w*t;
 float h=a*sin(phase);
 return vec4(h,k*(a*cos(phase)),h*min(.21,dot(k,k)));
}
vec4 seaAt(vec2 localPoint,vec2 weatherPoint){
 vec2 v=worldWater(localPoint);
 vec4 h=(${swell.map(([x,z,a,w])=>'wave(v,vec2('+x+','+z+'),'+a+','+w+')').join('+')});
 // Differentiate the smooth band envelope as well as each wave.
 float offset=weatherPoint.y+front.x;
 float f=clamp((abs(offset)-${inner}.)/${outer-inner}.,0.,1.);
 float slope=-front.y*sign(offset)*6.*f*(1.-f)/${outer-inner}.;
 float base=h.x;
 h*=1.+(storm+${extraSea}*seaBand(weatherPoint))*2.;
 h.z+=base*2.*${extraSea}*slope;
 h.yz=mat2(seaFrame.z,-seaFrame.w,seaFrame.w,seaFrame.z)*h.yz;
 return h;
}
vec4 sea(vec2 point){return seaAt(point,worldWater(point));}`
