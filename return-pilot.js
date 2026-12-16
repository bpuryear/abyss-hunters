// Sable's pilot is separate from Fjord's appointment. An independent
// arrival requires the port to move its short-clearance team once.
function assign(s,north,short=12){
  const {traffic:t,plan}=s.battle
  t.main.hold=north?short:210
  t.alternate.hold=north?210:short
  s.goal.hold=plan.stops[0].hold=(t.diverted?t.alternate:t.main).hold
}

export function postPilot(s,seed){
  const b=s.battle
  b.ocean111=true
  if(seed===1987)return // Classic title departure has both teams on duty.
  assign(s,Math.imul(seed,0x9e3779b1)<0)
}

export function pilotTimes(t){
  return 'East '+t.main.hold+' s · West '+t.alternate.hold+' s'
}

// The reservation stays at the booked passage if Sable changes course.
export function reservePilot(s){
  const b=s.battle
  b.cargo.reservedLane=b.traffic.diverted?'alternate':'main'
  assign(s,!b.traffic.diverted)
}

// A fixed clearance trades the chance of a short wait for certainty.
// The port stops taking reservations five minutes before the appointment.
export function exitOffer(s){
  const b=s?.battle,g=b?.convoy,t=b?.traffic
  if(!s?.single||s.result||!b?.reports166||!g?.priority||b.exitBooking||
     g.arrivedAt!=null||b.transfer||b.plan.seconds||t.main.hold===t.alternate.hold)return null
  const until=g.pilotAt-300
  return s.time<until?{lane:t.diverted?'alternate':'main',until}:null
}

export function bookExit(s){
  const offer=exitOffer(s)
  if(!offer)return false
  const b=s.battle,{lane}=offer
  b.exitBooking={lane,time:s.time}
  assign(s,lane==='main',90)
  b.report=b.traffic[lane].name+' booked · '+pilotTimes(b.traffic)+'.'
  return true
}

export function transferPilot(s){
  const b=s.battle,t=b.traffic,g=b.convoy
  if(!b.ocean111||b.exitBooking||b.cargo?.reservedLane||!g.splitAt||b.transfer||b.missedPilot||t.main.hold===t.alternate.hold)return ''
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
