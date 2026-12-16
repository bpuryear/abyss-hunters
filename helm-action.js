// Applies to new player inputs only. Historical guide and divert commands
// must keep their original meaning when replaying an older journal.
export function sealedHelm(s){
  return !!(s?.single&&s.battle?.ocean112&&s.battle.duty?.mode==='sealed')
}

export function manualOrders(s){
  return !!s?.battle?.reports166||sealedHelm(s)
}

// These patrols retain Auto, W1 and Direct. Dispatch duties have their
// own order flow even in journals that share the same crossing chart.
export function waypointPatrol(s){
  const b=s?.battle
  if(!s?.single||!b?.traffic||b.duty)return false
  // The original Open ocean charts predate the civilian crossing rules.
  return !!b.kelda145||!b.ocean110
}

// Versions 6–12 have a station assignment and the original waypoint helm.
// Newer sealed orders use manual controls and pilot bookings only lock the exit.
export function waypointControls(s){
  const b=s?.battle
  return waypointPatrol(s)||!!(s?.single&&b?.traffic&&!b.ocean112&&
    ['relief','recall','sealed','berth','queue','slot','exchange'].includes(b.duty?.mode))
}
