// A short fictional passage between two roadsteads. Only the formation,
// its charted route and elapsed world seconds enter this clock.
const rad=Math.PI/180
const metrePerKnot=.514444

export function assignPassage(contacts,seed,second){
  const lead=contacts.find(v=>v.id==='C05')
  if(!lead)return null
  const escort=contacts.find(v=>v.id==='C06')
  const {x,y,heading,speed}=lead
  Object.assign(escort,{x:x-320,y:y+640,heading,speed})
  const east=seed%2===1?1900:2200
  return {id:'Kelda group',assignment:second?'19-jun-passage':'18-jun-passage',
    members:[lead.id,escort.id],departed:0,phase:'under way',
    bend:x+300,destination:{x:x+east,y:y+(second?-410:490)}}
}

// Both ships steer the same legs in parallel lanes. Stop at their own
// berths, slowing over the final approach. Damage releases ordinary motion.
export function advancePassage(group,contacts,time){
  if(!group||group.phase!=='under way')return
  const [lead,escort]=group.members.map(id=>contacts.find(v=>v.id===id))
  const dx=group.destination.x-lead.x,dy=group.destination.y-lead.y
  const remaining=Math.hypot(dx,dy)
  if(lead.x>=group.bend){
    const course=Math.atan2(dx,dy)/rad
    lead.heading+=Math.max(-1,Math.min(1,course-lead.heading))
  }
  const speed=Math.min(8,Math.sqrt(.32*remaining/metrePerKnot))
  const distance=Math.min(remaining,speed*metrePerKnot)
  for(const v of [lead,escort]){
    v.heading=lead.heading
    v.x+=distance*Math.sin(v.heading*rad)
    v.y+=distance*Math.cos(v.heading*rad)
    v.speed=speed
  }
  if(distance===remaining){
    group.phase='arrived'
    group.arrived=time
    for(const v of [lead,escort]){
      v.speed=0
      v.atAnchor=true
    }
    return 'arrival'
  }
}
// Resolve commitments after impacts on this tick, before either ship can
// take another step. Even a hit elsewhere can call Tern away.
export function interruptPassage(group,contacts,sweep,time){
  if(group?.phase!=='under way')return
  const damaged=contacts.find(v=>group.members.includes(v.id)&&v.loss)
  if(!damaged&&!sweep)return
  group.phase='interrupted'
  group.interrupted=time
  group.cause=damaged?damaged.id+' hit':'Tern reassigned'
}
