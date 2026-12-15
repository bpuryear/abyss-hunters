// Sable's pilot is separate from Fjord's appointment. An independent
// arrival requires the port to move its short-clearance team once.
function assign(s,north){
  const {traffic:t,plan}=s.battle
  t.main.hold=north?12:210
  t.alternate.hold=north?210:12
  s.goal.hold=plan.stops[0].hold=(t.diverted?t.alternate:t.main).hold
}

export function postPilot(s,seed){
  const b=s.battle
  b.ocean111=true
  if(seed===1987)return // Classic title departure has both teams on duty.
  assign(s,Math.imul(seed,0x9e3779b1)<0)
}

export function pilotTimes(t){
  return 'North '+t.main.hold+' s · Outer '+t.alternate.hold+' s'
}

// The reservation stays at the booked passage if Sable changes course.
export function reservePilot(s){
  const b=s.battle
  b.cargo.reservedLane=b.traffic.diverted?'alternate':'main'
  assign(s,!b.traffic.diverted)
}

export function transferPilot(s){
  const b=s.battle,t=b.traffic,g=b.convoy
  if(!b.ocean111||b.cargo?.reservedLane||!g.splitAt||b.transfer||b.missedPilot||t.main.hold===t.alternate.hold)return ''
  if(b.ocean112&&b.duty&&s.time>g.pilotAt&&(!g.arrivedAt||g.arrivedAt>g.pilotAt)){
    b.missedPilot={time:s.time,message:'Fjord late · Pilot stays · '+pilotTimes(t)}
    return b.missedPilot.message
  }
  if(g.arrivedAt!==s.time)return ''
  // Honor a clearance already in progress on arrival.
  if(b.plan.seconds)return ''
  assign(s,t.main.hold!==12)
  b.transfer={time:s.time,message:'Fjord arrived · Pilot moved · '+pilotTimes(t)}
  return b.transfer.message
}
