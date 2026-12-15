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
