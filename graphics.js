const qualities=['balanced','high','adaptive','economy']

export function qualityFor(prefs){
  if(qualities.includes(prefs?.quality))return prefs.quality
  // Older saves could enable both options. Economy took precedence.
  if(prefs?.eco)return 'economy'
  return prefs?.nativeWater?'high':'balanced'
}

// w is the CSS width. cap limits the rendered width in pixels.
export function renderScale(w,dpr,eco,cap=Infinity){
  return eco?Math.min(.5,480/w):Math.min(2,dpr||1,3840/w,cap/w)
}
