// Inspect only written reports. A delivery may replace an expiring card
// without changing the visible roster, its count or the station message.
export function archivedReportDue(s){
  // Before the tick, including a renewal that will replace the same card.
  const b=s.battle
  if(!b?.survey164||b.reports166)return false
  return b.observation?.until===s.time+1||Object.values(b.reportUntil??{}).includes(s.time+1)
}

export function confirmedSunk(s,id){
  const career=s.battle.career
  return career?.war&&career.engagements.some(e=>e.id===id&&e.sunkAt>0&&e.sunkAt<=s.time)
}

export function reportEvent(s,archivedDue=false){
  if(archivedDue)return s.battle.discovery||''
  const entries=s.battle?.reports166
  if(!entries?.length)return ''
  const newest=entries[0]
  const received=newest.time===s.time
  const expired=entries.find(r=>r.time===s.time-180)
  if(received&&expired?.id===newest.id)return newest.station+' · '+newest.name+' renewed'
  // A newer report may already cover the same ship. The earlier card
  // stays in Watch, but its expiry is not a loss of contact.
  const lost=expired&&!(s.battle.reportUntil?.[expired.id]>s.time)&&!confirmedSunk(s,expired.id)
  if(!received)return lost?expired.name+' · Report expired':''
  return (lost?expired.name+' expired · ':'')+newest.station+' · '+newest.name+' reported'
}
