import {speedLimit} from './speed-limit.js'
import {projectHold,passageWindows} from './passage-window.js'
import {clock} from './operations.js'

// Only use the posted terms and the two published pilot allocations.
// The captain cannot know which allocation will apply at arrival.
export function repairReturns(s){
  const b=s.battle
  if(!s.single||!b?.ocean112||b.duty?.mode!=='sealed'||!b.secured||s.result||b.patch?.remaining||
      (!s.repairing&&(!s.repairs||s.hull>=100||s.deadline-s.time<60)))return
  const schedule=passageWindows(s)
  const duration=s.repairing||60
  const job={...s,repairing:duration,targetSpeed:0,battle:{...b,pumping:false,repairResume:false}}
  function branch(hold){
    function end(state,restart){
      const preview={...state,goal:{...s.goal,hold}}
      const {finish,noWindow,projection}=projectHold(preview,schedule,restart)
      if(projection.warning&&(!finish||state.time+projection.warning.t<=finish))return 'Check depth'
      if(finish)return clock(finish)
      return noWindow?'No finish':'Traffic uncertain'
    }
    return {hold,keep:s.repairing?null:end(s),stop:end(job),resume:end(job,16)}
  }
  const other=b.traffic.diverted?b.traffic.main.hold:b.traffic.alternate.hold
  const pending=other!==s.goal.hold&&!b.transfer&&!b.convoy.arrivedAt&&!b.plan.seconds&&s.time<=b.convoy.pilotAt
  return {...branch(s.goal.hold),change:pending?branch(other):null,duration,
    repaired:Math.floor(Math.min(100,s.hull+25)),limit:speedLimit(s)}
}

export function repairChoices(s){
  const p=repairReturns(s)
  if(!p)return ''
  const queued=s.battle.repairResume
  const speed=s.targetSpeed+' kn ordered'+(p.limit.max<s.targetSpeed?' · '+p.limit.cause+' limit '+p.limit.max+' kn':'')
  const cost=s.repairing?'Work ends '+clock(s.time+p.duration):'60s · 1 kit'
  const timing=end=>'<span class="'+(end==='No finish'?'late':'finish')+'">'+end+'</span>'
  const row=(key,title,detail,hull,plan)=>{
    const label=key?'<button data-detail="'+key+'">'+title+'</button>':'<strong>'+title+'</strong>'
    return '<div class="detailRow">'+label+'<span>'+detail+'</span><span>'+hull+'%</span>'+
      timing(p[plan])+(p.change?timing(p.change[plan]):'')+'</div>'
  }
  const rows=s.repairing?
    row(null,queued?'Restart queued':'Stay stopped',queued?'16 kn at '+clock(s.time+p.duration):cost,p.repaired,queued?'resume':'stop')+
    (queued?row('cancelResume','Cancel restart','Finish repair · stay stopped',p.repaired,'stop'):''):
    row(null,'Keep orders',speed,Math.floor(s.hull),'keep')+
    row('hull','Repair hull',cost+' · stay stopped',p.repaired,'stop')+
    row('resume','Repair + 16 kn',cost+' · then restart',p.repaired,'resume')
  const pilot=p.change?' If Fjord arrives alone by '+clock(s.battle.convoy.pilotAt)+' before your hold starts, use the last column.':''
  return `<div class="repairChoices" data-swap="${!!p.change}">
    <div class="detailRow headings"><span>Order</span><span>Engine plan</span><span>Hull</span><span>Posted · ${p.hold}s</span>${p.change?'<span>Swap · '+p.change.hold+'s</span>':''}</div>
    ${rows}
    <p>Estimated hold finish by ${clock(s.deadline)}.${pilot} Excludes new damage and delays.</p>
  </div>`
}
