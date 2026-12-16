// Exposure-adjusted attenuation in metres. Diffuse skylight survives farther
// than directional sunlight. The floors preserve shape at gameplay exposure,
// not a calibrated radiometer reading. No dependence on zoom or wall time.
export function oceanLight(eyeDepth,subjectDepth,storm){
  const eye=Math.max(0,eyeDepth),subject=Math.max(0,subjectDepth)
  const cloud=Math.min(1,Math.max(0,storm))
  const diffuse=.25+.75*Math.exp(-.006*subject)
  const direct=.09+.91*Math.exp(-.012*subject)
  const scatter=.31+.69*Math.exp(-.007*eye)
  const blue=1-Math.exp(-.007*eye)
  const filtered=1-Math.exp(-.009*subject)
  return {
    diffuse:diffuse*(1-.12*cloud),
    direct:direct*(1-.38*cloud),
    filtered,scatter,
    red:scatter*(1-.72*blue),
    green:scatter*(1-.22*blue),
    blue:scatter*(1+.22*blue),
    shafts:1.35*Math.exp(-.015*eye)*(1-.55*cloud),
    // Interpolate over the line of sight. FogExp2 handles metric distance.
    haze:.00255+.00145*(1-Math.exp(-.004*(subject+eye)))+.00085*cloud
  }
}
