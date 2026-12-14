// Shared by the dome and its reflection. Match sea haze at elevation zero.
// The existing n() and fb() use the renderer's seeded noise field.
export const skyShader = `
vec3 sky(vec3 d){
  const vec3 warm=vec3(1.,.58,.25);
  vec3 sunDir=normalize(vec3(-.55,.16,-.9));
  float mu=clamp(dot(d,sunDir),0.,1.);
  float h=clamp(d.y,0.,1.);
  float clear=1.-storm;
  float halo=pow(mu,24.);
  vec3 horizon=vec3(.98,.78,.65)*(1.-.47*storm)+warm*(.5*halo*clear);
  if(h<.001)return horizon;

  // Shell curvature keeps the distant cloud deck finite. Higher clouds
  // drift slowly across the sky behind the ragged, lower stratus.
  vec2 wind=t*vec2(.009,-.004)*(1.+1.4*storm);
  vec2 high=d.xz*inversesqrt(h*h+.024)+wind*.38;
  vec2 uv=d.xz*inversesqrt(h*h+.006)*.83+wind;
  float veil=n(high*vec2(1.4,4.6))*.69+n(high*vec2(3.,9.))*.31;
  float layer=fb(uv);
  float wisps=n(uv*17.3-wind*2.)-.5;
  float density=layer+.085*wisps+.235*storm;
  float cover=smoothstep(.46,.655,density);
  float shade=smoothstep(.49,.82,density);

  vec3 air=mix(vec3(.66,.72,.78),vec3(.09,.24,.38),1.-exp(-h*3.7));
  air*=1.-.41*storm;
  air=mix(air,vec3(.98,.87,.75)*(1.-.44*storm),.5*smoothstep(.34,.82,veil));
  air+=warm*clear*(.47*halo+.35*pow(mu,200.));

  vec3 base=mix(vec3(.57,.59,.61),vec3(.13,.20,.25),shade);
  float rim=(1.-smoothstep(.49,.61,density))*(.3+.7*halo);
  vec3 cloud=base*(1.-.34*storm)+warm*clear*(rim+.18*halo);
  vec3 color=mix(air,cloud,cover);
  // Soft apparent limb plus a small forward-scattering aureole.
  float chord=length(d-sunDir);
  float disk=1.-smoothstep(.004,.0068,chord);
  float glare=.014/(.012+chord);
  color+=vec3(1.,.87,.65)*(disk*2.+glare)*clear*(1.-cover*.96);
  return mix(horizon,color,1.-exp(-h*10.));
}
`
