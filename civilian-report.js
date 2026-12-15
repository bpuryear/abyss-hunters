// Copy only the current public readings. A report carries no live references.
export function civilianReport(s,id){
  const member=s?.battle?.convoy?.members?.find(v=>v.id===id)
  if(!member)return null
  const {name,kind,job,speed,x,y}=member
  return {
    id:member.id,name,
    kind:kind==='liner'?'Cargo liner':'Tug',
    job:job==='Waiting'?'Pacing':job,
    speed:speed.toFixed(1)+' kn',
    range:(Math.hypot(x-s.x,y-s.y)/1000).toFixed(2)+' km from Sable'
  }
}
