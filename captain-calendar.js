// Elapsed seconds from the second departure, 19 June 1984 at 06:00 UTC.
export const nextMorning=86400
export const missedDeparture=career=>career.portReport?.time>nextMorning
// Fictional campaign pacing. Faslane restores the first patrol's missing
// hull points and stores in sequence during the overnight stop.
export function readyAt(report){
  const {yard,time}=report
  return time+(yard?yard.points*1800+yard.kits*3600:0)
}
export const inYardAtDeparture=report=>report.time<=nextMorning&&readyAt(report)>nextMorning

// Journal reconstruction is bounded. A completed return needs no journal.
export const replayLimit=mission=>mission==='free'||mission==='ferry'?2*nextMorning:nextMorning
export const morningTime=s=>s.time-(s.battle?.career?.ferry?nextMorning:0)
export const diversionAt=1800
export const reopenAt=2100
export const ceasefireAt=2700
export const accord='Both delegations ratified the Reykjavík accord.'

export function eastReserved(s){
  const c=s.battle?.career
  const t=morningTime(s)
  return !!c&&!c.legacy&&t>=diversionAt&&t<reopenAt
}

export const lindenFirst='linden-first',lindenSecond='linden-second'
export const atLinden=career=>career.events.includes(career.portReport?lindenSecond:lindenFirst)
export const patrolArea=patrol=>patrol.linden?'Linden Roads':'West Sound'
// Only departures verified for this campaign. Other ocean seeds may load a training watch.
export const campaignSeeds=[7,8,10]
export const reliefScheduled=seed=>seed!==8

// Seconds after the second departure. Collection on the final tick counts.
export const pickupDue=mission=>mission==='onward'?900:mission==='replacement'?1200:0
export function missedPickup(career){
  const due=pickupDue(career.mission)
  const report=career.secondReport??career.ending
  return !!due&&report?.collectedAt===null&&(career.secondReport?.time??ceasefireAt)>=due
}

export const surveySite={x:1000,y:2500,radius:500,due:1200}
export const surveySeconds=60
export const volunteerFrom=180
export const volunteerUntil=surveySite.due-surveySeconds
export function canVolunteer(s){
  const c=s.battle?.career
  return !!(c?.morrowWindow&&s.battle.c.seed===8&&c.mission==='explore'&&!c.survey&&!s.result&&
    s.time>=volunteerFrom&&s.time<=volunteerUntil)
}
export const surveyOffered=({portReport:r,seed})=>seed===8&&r?.responder==='none'&&!r.reliefAvailable

// A local report gives Morrow's own crew a sailing window on 19 June.
// The dated service comes from the report, even after Sable returns to port.
export const morrowDeparture=1500
export const westStart=2220
export const westEnd=2340
export const morrowWindow='morrow-window'
const held={second:morrowDeparture,place:'Morrow',title:'Morrow stayed at Linden Roads',
  detail:'No weather report arrived by 06:20. The passengers are still waiting.'}
const sailed={second:morrowDeparture,place:'Morrow',title:'Morrow sailed',
  detail:'With Sable’s report, the ferry crew took the passengers west. West exit reserved 06:37–06:39 UTC.'}
const crossing={second:westStart,place:'West',title:'West reserved for Morrow',
  detail:'The ferry is crossing West. Return holds reset until 06:39 UTC.'}
const clear={second:westEnd,place:'West',title:'Morrow cleared West',
  detail:'Sable’s report let the ferry crew sail with the waiting passengers. West reopened.'}

const sailing=[sailed,crossing,clear],waiting=[held]
const timely=at=>at>0&&at<=surveySite.due
export function morrowSchedule(reportedAt){
  return timely(reportedAt)?sailing:waiting
}
export function westReserved(s){
  const c=s.battle?.career
  return !!(c?.morrowWindow&&timely(c.survey?.at)&&s.time>=westStart&&s.time<westEnd)
}
export function morrowPosition(s){
  const c=s.battle?.career
  if(!c?.morrowWindow||s.time<morrowDeparture||s.time>=westEnd||!timely(c.survey?.at))return null
  const west=s.battle.traffic.alternate
  const fraction=(s.time-morrowDeparture)/((westStart+westEnd)/2-morrowDeparture)
  return {x:surveySite.x+(west.x-surveySite.x)*fraction,y:surveySite.y+(west.y-surveySite.y)*fraction}
}

export function ferryUpdate(career){
  if(!career.events?.includes(morrowWindow))return ''
  const now=(Date.parse(career.calendar)-Date.parse('1984-06-19T06:00:00Z'))/1000
  const sent=(career.secondReport??career.ending)?.reportedAt
  const event=morrowSchedule(sent).findLast(e=>e.second<=now)
  if(!event)return sent?'Morrow is due to sail at 06:25 UTC.':'No report sent. Morrow remains at Linden Roads.'
  const stamp=new Date((21600+event.second)*1000).toISOString().slice(11,16)
  return '19 June · '+stamp+' UTC · '+event.title+'. '+event.detail
}
