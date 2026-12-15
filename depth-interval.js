// Only inspect samples that have already happened. A later repetition
// of the same order belongs to a separate interval.
export function depthInterval(frames,time){
  const order=frames[time].orderedDepth
  let start=time
  while(start>0&&frames[start-1].orderedDepth===order)start--
  for(let i=start;i<frames.length;i++){
    if(frames[i].orderedDepth!==order)return {start,changed:i}
    if(frames[i].depth===Math.round(order))return {start,reached:i}
  }
  return {start}
}
