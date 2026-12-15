import {clock} from './operations.js'

// Booking includes direct Auto helm. Both normal route orders clear W1.
// Select the route before signing so the permit lock only applies afterward.
export function bookPassage(s,key,order,report){
  const b=s.battle,duty=b?.duty
  if(!s.single||s.repairing||!bookingDue(s)||!b.traffic||!b.plan)return false
  const revised=s.time===120
  if(key!=='northSlot'&&key!=='outerSlot')return false
  const outer=key==='outerSlot'
  const close=outer?duty.outerClose:duty.northClose
  if(!Number.isInteger(close)||close<=s.time)return false

  const change=outer!==b.traffic.diverted
  if(revised)delete duty.permit
  if(!order(s,change?'divert':'waypoint',null)){
    if(revised)duty.permit='north'
    return false
  }
  order(s,'speed',outer&&!revised?0:16)
  duty.permit=outer?'outer':'north'
  s.deadline=close
  if(revised){
    duty.confirmed=true
    b.report=(outer?'Outer booked':'North booked')+' · Shore retains watch. Auto 16 kn. Finish by '+clock(close)+'.'
    report(s,b.report)
    return true
  }
  if(!outer)b.secured=s.time

  b.report=(outer?
    'Outer booked · North forfeited. Stop for Bergen.':
    duty.mode==='exchange'?'North booked · Shore takes watch. Review at 02:00.':
    'North booked · Outer forfeited. Shore takes watch. Auto 16 kn.')+
    ' Finish by '+clock(close)+'.'
  report(s,b.report)
  return true
}

export const isPilot=d=>d?.mode==='slot'||d?.mode==='exchange'
export function bookingDue(s){
  const d=s?.battle?.duty
  if(!isPilot(d)||s.result)return false
  return s.time===60&&!d.permit&&!s.battle.secured||
    s.time===120&&d.mode==='exchange'&&!!d.revision&&!d.confirmed
}

// The port schedule changes once. Sharing the same arrival clock lets
// paired tests vary only which pilot is recalled early.
export function applySchedule(s,earlyNorth){
  const d=s.battle.duty
  d.northClose=earlyNorth?885:1005
  d.outerClose=earlyNorth?1215:1095
  s.deadline=d.northClose
  d.revision='Port recalls '+(earlyNorth?'North pilot · 16:45 → 14:45':'Outer pilot · 20:15 → 18:15')+'. Exchange available.'
  s.battle.report=d.revision
}
