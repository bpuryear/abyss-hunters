// Elapsed seconds from the second departure, 19 June 1984 at 06:00 UTC.
export const diversionAt=1800
export const reopenAt=2100
export const ceasefireAt=2700
export const accord='Both delegations ratified the Reykjavík accord.'

export function eastReserved(s){
  const c=s.battle?.career
  return !!c&&!c.ferry&&!c.legacy&&s.time>=diversionAt&&s.time<reopenAt
}

// Only departures verified for this campaign. Other ocean seeds may load a training watch.
export const campaignSeeds=[7,8,10]
export const reliefScheduled=seed=>seed!==8

export const surveySite={x:1000,y:2500,radius:500,due:1200}
export const surveySeconds=60
export const surveyOffered=({portReport:r,seed})=>seed===8&&r?.responder==='none'&&!r.reliefAvailable
