// Inspect only written reports. A delivery may replace an expiring card
// without changing the visible roster, its count or the station message.
export function archivedReportDue(s){
  // Before the tick, including a renewal that will replace the same card.
  const b=s.battle
  if(!b?.survey164||b.reports166)return false
  return b.observation?.until===s.time+1||Object.values(b.reportUntil??{}).includes(s.time+1)
}

export function reportEvent(s,archivedDue=false){
  if(archivedDue)return s.battle.discovery||''
  const entries=s.battle?.reports166
  if(!entries?.length)return ''
  const newest=entries[0]
  const received=newest.time===s.time
  const expired=entries.find(r=>r.time===s.time-180)
  if(received&&expired?.id===newest.id)return newest.station+' · '+newest.name+' renewed'
  // Only a public sinking confirmation retires the expiry interruption.
  // The ledger and any new delivery on this tick remain independent.
  const career=s.battle.career
  const confirmed=expired&&career?.war&&career.engagements.some(e=>e.id===expired.id&&e.sunkAt>0&&e.sunkAt<=s.time)
  const lost=expired&&!confirmed
  if(!received)return lost?expired.name+' · Report expired':''
  return (lost?expired.name+' expired · ':'')+newest.station+' · '+newest.name+' reported'
}
