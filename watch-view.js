// A read-only projection for map, camera and roster. Keep undisclosed
// simulation units out of view without rewriting the patrol or its journal.
export function watchView(s){
  const b=s?.battle
  if(!b?.survey164)return s
  const contacts=s.contacts.filter(v=>v.role==='Traffic'||
    (Object.hasOwn(b.seen164??{},v.id)&&b.seen164[v.id]===true))
  const selected=contacts.some(v=>v.id===b.selected)?b.selected:null
  // The sweep overlay and lane readout both depend on the escort's pose.
  const sweep=contacts.some(v=>v.id==='C06')?b.sweep:null
  const battle={...b,selected,sweep}
  // A current sighting never grants the group's private itinerary.
  delete battle.passage
  if(b.flight?.phase==='scheduled')delete battle.flight
  else if(b.flight)battle.flight={phase:b.flight.phase,withdrawn:b.flight.withdrawn}
  // The watch announces a hold and its release even without a contact.
  // Keep only the affected lane when projecting an unidentified crossing.
  if(!sweep&&b.sweep?.holding&&!b.sweep.done)battle.blockedLane=b.sweep.lane
  return {...s,contacts,battle}
}
