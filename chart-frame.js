// Fit the two vessel centres in CSS pixels. When an inset cannot fit both
// margins on an axis, reserve a quarter of that axis on either side instead.
function axisScale(size,padding,distance){
  if(!distance)return Infinity
  return (size>2*padding?size-2*padding:size/2)/distance
}

export function pairFrame(a,b,w,h){
  w=Math.max(1,w)
  h=Math.max(1,h)
  const scale=Math.min(h/800,
    axisScale(w,115,Math.abs(a.x-b.x)),
    axisScale(h,90,Math.abs(a.y-b.y)))
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,scale}
}

export function passageFrame(s,draft,w,h){
  w=Math.max(1,w)
  h=Math.max(1,h)
  let west=s.x,east=s.x,south=s.y,north=s.y
  function include({x,y},radius=0){
    west=Math.min(west,x-radius)
    east=Math.max(east,x+radius)
    south=Math.min(south,y-radius)
    north=Math.max(north,y+radius)
  }
  const {traffic:{main,alternate},convoy}=s.battle
  include(main,main.radius)
  include(alternate,alternate.radius)
  for(const path of [draft?.current,draft?.proposed,draft?.guidedTrack]){
    for(const p of path?.points??[])if(p.t===undefined||p.t<=360)include(p)
  }
  for(const v of convoy?.members??[]){
    if(Math.hypot(v.x-alternate.x,v.y-alternate.y)<=3000)include(v)
  }
  // Reserve 70 px above and 100 below. North plots upward, so a
  // southward shift of the pivot puts the bounds 15 px above centre.
  const scale=Math.min(.18,axisScale(w,130,east-west),axisScale(h,85,north-south))
  return {x:(west+east)/2,y:(south+north)/2-(h>170?15/scale:0),scale}
}
