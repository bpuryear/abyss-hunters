// Copy the awarded card once. Later views can never refresh an old report
// from a moving unit or expose fields that weren't part of the report.
export function appendReport(s,station,card){
  const reports=s.battle.reports166??=[]
  const {id,name,x,y}=card
  reports.unshift({id,name,time:s.time,station,x,y})
  if(reports.length>64)reports.length=64
}

export function reportRows(s,station=null){
  const seen=new Set(),rows=[]
  for(const report of s?.battle?.reports166??[]){
    if(station!==null&&report.station!==station)continue
    if(seen.has(report.id))continue
    seen.add(report.id)
    const age=s.time-report.time
    rows.push({...report,age,expired:age>=180})
  }
  return rows
}
