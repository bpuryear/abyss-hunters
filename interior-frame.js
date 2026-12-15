// Orthographic view. Room centres are ten metres apart. The set extends
// from z = -2.5 to .93, so the outermost projected corner varies with yaw.
export function interiorFrame(w,h,focus,yaw,pitch){
  const half=Math.max(focus<0?16.1:6.5,(focus<0?3.65:2.9)*w/h)
  if(focus<0)return {half,x:0,y:0}
  const side=focus-1,c=Math.cos(yaw),s=Math.sin(yaw)
  const edge=15*c+1.715*Math.abs(s)+side*.785*s
  const x=side*Math.min(10,Math.max(0,(edge+.3-half)/c))
  // Keep the selected room vertically centred when looking along the deck.
  const y=-Math.sin(pitch)*((side*10-x)*s-.785*c)
  return {half,x,y}
}
