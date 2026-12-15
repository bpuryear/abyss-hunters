import {clock} from './operations.js'

// Booking includes direct Auto helm. Both normal route orders clear W1.
// Select the route before signing so the permit lock only applies afterward.
export function bookPassage(s,key,order,report){
  const b=s.battle,duty=b?.duty
  if(!s.single||s.result||s.repairing||s.time!==60||duty?.mode!=='slot'||
     duty.permit||b.secured||!b.traffic||!b.plan)return false
  if(key!=='northSlot'&&key!=='outerSlot')return false
  const outer=key==='outerSlot'
  const close=outer?duty.outerClose:duty.northClose
  if(!Number.isInteger(close)||close<=s.time)return false

  const change=outer!==b.traffic.diverted
  if(!order(s,change?'divert':'waypoint',null))return false
  order(s,'speed',outer?0:16)
  duty.permit=outer?'outer':'north'
  s.deadline=close
  if(!outer)b.secured=s.time

  b.report=(outer?
    'Outer booked · North forfeited. Stop for Bergen.':
    'North booked · Outer forfeited. Shore takes watch. Auto 16 kn.')+
    ' Finish by '+clock(close)+'.'
  report(s,b.report)
  return true
}
