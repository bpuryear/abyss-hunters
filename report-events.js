// Inspect only written reports. A delivery may replace an expiring card
// without changing the visible roster, its count or the station message.
export function reportEvent(s){
  const entries=s.battle?.reports166
  if(!entries?.length)return ''
  const newest=entries[0]
  const received=newest.time===s.time
  const expired=entries.find(r=>r.time===s.time-180)
  if(!received)return expired?expired.name+' · Report expired':''
  if(expired?.id===newest.id)return newest.station+' · '+newest.name+' renewed'
  return (expired?expired.name+' expired · ':'')+newest.station+' · '+newest.name+' reported'
}
