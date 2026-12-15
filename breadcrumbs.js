// A chart progress bar for the three cinematic sweeps. Only the elapsed
// part is drawn. Moving vessels cannot rewrite previously displayed points.
// No per-frame state, contact lookup or effect on the encounter outcome.
const maxSeconds=36
export function breadcrumbs(s){
  const run=s.battle?.wake?.run
  if(!run?.anchors)return []
  const seconds=run.span*3
  const elapsed=Math.min(maxSeconds,seconds,Math.floor(s.time-run.start))
  const [a,b]=run.anchors
  const points=[]
  for(let i=0;i<=elapsed;i++){
    const fraction=i/seconds
    points.push({x:a.x+(b.x-a.x)*fraction,y:a.y+(b.y-a.y)*fraction,time:run.start+i})
  }
  return points
}
