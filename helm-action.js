// Applies to new player inputs only. Historical guide and divert commands
// must keep their original meaning when replaying an older journal.
export function sealedHelm(s){
  return !!(s?.single&&s.battle?.ocean112&&s.battle.duty?.mode==='sealed')
}

export function manualOrders(s){
  return !!s?.battle?.reports166||sealedHelm(s)
}
