// A decimal speed of zero must mean the vessel has actually stopped.
export function civilianSpeed(knots,zero='0.0 kn'){
  if(knots===0)return zero
  return knots<.05?'<0.1 kn':knots.toFixed(1)+' kn'
}

const bearing=value=>String(Math.round(value+360)%360).padStart(3,'0')+'°'
function motion(v,flow){
  const speed=Math.hypot(flow.x,flow.y)
  return {heading:bearing(v.heading),track:v.groundSpeed?bearing(v.course):'—',
    speed:civilianSpeed(v.groundSpeed),set:speed?bearing(Math.atan2(flow.x,flow.y)*180/Math.PI):'—',
    drift:civilianSpeed(speed/.514444)}
}

// Copy only the current public readings. A report carries no live references.
export function civilianReport(s,id){
  const member=s?.battle?.convoy?.members?.find(v=>v.id===id)
  if(!member)return null
  const {name,kind,job,speed,x,y}=member
  return {
    id:member.id,name,
    ...(s.battle.convoy.flow?{motion:motion(member,s.battle.convoy.flow)}:{}),
    kind:kind==='liner'?'Cargo liner':'Tug',
    job:activity(job,true),
    speed:civilianSpeed(speed),
    range:(Math.hypot(x-s.x,y-s.y)/1000).toFixed(2)+' km from Sable'
  }
}

// Keep simulation jobs stable across saves. Compact labels share the chart
// and roster, while reports have room to explain the reason for a change.
export function activity(job,detail=false){
  switch(job){
    case 'Heavy seas':return detail?'Heavy seas · speed limited':'Heavy seas'
    case 'Independent':return detail?'Sailing independently':'Independent'
    case 'Waiting':return detail?'Holding back for convoy':'Holding back'
    case 'Matching pace':return detail?'Matching Bergen’s pace':'Pacing Bergen'
    case 'Yielding':return detail?'Yielding to traffic':'Traffic delay'
    case 'Regrouping':return detail?'Regrouping with convoy':'Regrouping'
    default:return job
  }
}

// Prefer an ongoing delay. Show its end for 30 simulation seconds unless
// another ship needs to yield. History contains only public job changes.
export function trafficNotice(group,now){
  let last=null
  for(const {id,name} of group.members){
    const history=group.history[id]
    for(let i=history.length-1;i>=0;i--){
      const start=history[i].time
      if(start>now||history[i].job!=='Yielding')continue
      const end=history[i+1]?.time
      if(end===undefined||end>now)return {id,name,start,end:null}
      if(now-end<30&&(!last||end>last.end))last={id,name,start,end}
      break
    }
  }
  return last
}
export function recentActivity(s,id){
  const entries=s?.battle?.convoy?.history?.[id]
  if(!Array.isArray(entries))return []
  return entries.filter(entry=>entry.time<=s.time).reverse()
    .map(({time,job},i,rows)=>{
      if(!['Yielding','Port hold','Engine trouble'].includes(job))return {time,job:activity(job,true)}
      const until=i===0?s.time:rows[i-1].time
      const label=job==='Yielding'&&i>0?'Yielded to traffic':activity(job,true)
      return {time,job:label,duration:until-time}
    })
}
