// Single wave table for the renderer and the analytic hull probes.
export const swell=[
  [.17,.07,.65,1.26],
  [-.07,.28,.35,1.64],
  [.55,.21,.17,2.42],
  [-.54,.62,.11,2.88],
  [.67,-1.3,.06,3.7]
]
const sinc=x=>Math.abs(x)<1e-6 ? 1-x*x/6 : Math.sin(x)/x

// Fit a plane through three transverse by seven longitudinal water patches.
// Average each sine across a patch analytically, avoiding false motion from
// sampling narrow crests at fixed intervals along a large hull.
export function floatPose(x,z,yaw,length,beam,t,storm){
  const cs=Math.cos(yaw),sn=Math.sin(yaw)
  const width=.8*beam/3, span=.88*length/7
  let mean=0,across=0,along=0
  for(const [kx,kz,amplitude,omega] of swell){
    const u=width*(kx*cs-kz*sn),v=span*(kx*sn+kz*cs)
    const weight=amplitude*sinc(.5*u)*sinc(.5*v)
    const phase=kx*x+kz*z+omega*t
    for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++){
      const y=weight*Math.sin(phase+i*v+j*u)
      mean+=y
      across+=j*y
      along+=i*y
    }
  }
  // In Three YXZ, +pitch raises the bow (local -Z) and +roll lifts +X.
  // Taper the angular response under steep chop. No frame-history filter,
  // so cuts, pause and revisiting a visual timestamp reproduce the pose.
  const sea=1+2*storm
  return {
    heave:mean*sea/21,
    pitch:.105*Math.tanh(-.65*along*sea/(84*span*.105)),
    roll:.19*Math.tanh(.48*across*sea/(14*width*.19))
  }
}

// Height, local X and Z slopes, and a band-limited crest curvature proxy.
// The hull frame maps chart north to -Z.
export const seaShader=`
uniform vec4 seaFrame;
vec2 worldWater(vec2 point){
 return seaFrame.xy+mat2(seaFrame.z,seaFrame.w,-seaFrame.w,seaFrame.z)*point;
}
vec4 wave(vec2 v,vec2 k,float a,float w){
 float phase=dot(v,k)+w*t;
 float h=a*sin(phase);
 return vec4(h,k*(a*cos(phase)),h*min(.21,dot(k,k)));
}
vec4 sea(vec2 localPoint){
 vec2 v=worldWater(localPoint);
 vec4 h=(1.+storm*2.)*(${swell.map(([x,z,a,w])=>'wave(v,vec2('+x+','+z+'),'+a+','+w+')').join('+')});
 h.yz=mat2(seaFrame.z,-seaFrame.w,seaFrame.w,seaFrame.z)*h.yz;
 return h;
}`
