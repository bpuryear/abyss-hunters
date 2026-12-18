// Elapsed seconds from the second departure, 19 June 1984 at 06:00 UTC.
export const nextMorning=86400

export function duration(seconds){
  const hours=Math.floor(seconds/3600),minutes=Math.floor(seconds/60)%60
  return [hours&&hours+' h',minutes&&minutes+' min',seconds%60&&seconds%60+' s'].filter(Boolean).join(' ')||'0 min'
}

// Fractional hull damage can leave a fractional service delay. The patrol
// ends on the first integer tick at or beyond its deadline.
export const patrolBudget=s=>duration(Math.max(0,Math.ceil(s.deadline-s.time)))
export const patrolRemaining=s=>'Return deadline · '+patrolBudget(s)+' remaining'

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
// Campaign departures use 06:00 UTC on consecutive days. Orders show
// calendar time while the helm and historical chart keep elapsed minutes.
const serviceDelay=s=>s.battle?.career?.service?.delay??0
export function campaignStamp(s,includeYear=false){
  const now=new Date(Date.UTC(1984,5,s.battle?.career?.war&&!s.battle.career.second?18:19,6,0,morningTime(s)+serviceDelay(s)))
  return now.getUTCDate()+' June'+(includeYear?' '+now.getUTCFullYear():'')+' · '+now.toISOString().slice(11,19)+' UTC'
}
export const utc=(seconds,precise=false)=>new Date((21600+seconds)*1000).toISOString().slice(11,precise?19:16)
export const trafficUTC=(start,end)=>utc(start,true)+'–'+utc(end,true)+' UTC'
// Exit forecasts are elapsed ticks. Apply yard time only when displaying
// UTC, retaining seconds for a cutoff that falls between whole minutes.
export function patrolUTC(s,t,compact=false){
  const tick=Math.floor(t+serviceDelay(s))
  return utc(tick,!compact||tick%60!==0)
}
export function patrolTraffic(s){
  const delay=serviceDelay(s)
  return delay?(start,end)=>trafficUTC(start+delay,end+delay):trafficUTC
}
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
export const ferryDue=900
export const ferryInPort='ferry-deadline-in-port'
export const reliefResponder=available=>available?'Lark':'none'

// Forecast for the board and settlement when the calendar advances. Keep
// the arrival report as it was when Sable entered port.
export function afterFerryDeadline(first){
  return first.at===null?
    {...first,at:ferryDue,responder:reliefResponder(first.reliefAvailable)}:first
}
export function reliefNews(career){
  if(!career.events.includes(ferryInPort))return ''
  return '18 June · 06:15 UTC · '+(career.portReport.reliefAvailable?
    'Lark took Morrow’s passengers and cancelled her supply run.':'No relief vessel reached Morrow.')
}

export const recorderWindow='recorder-window'
// On the outer route the storm tears a recorder loose. Lark normally retrieves it.
export const recoveryOffered=({seed,portReport})=>seed===10&&!!portReport&&afterFerryDeadline(portReport).responder==='Lark'
export const recorderSite={name:'Recorder',cargo:'Weather recorder',x:-1600,y:2500,radius:300,due:1080,maxSpeed:2}
// Seconds after the second departure. Collection on the final tick counts.
export const pickupDue=mission=>mission==='onward'?900:mission==='replacement'?1200:mission==='recovery'?recorderSite.due:0
export const pierSite={name:'West Pier',x:-1000,y:2500,radius:400,cargo:'Supplies',due:pickupDue('replacement')}
// Only the replacement morning without a survey or recorder request has
// a spare pier pickup for a free captain. Preserve already-sailed journals.
// New free patrols can also answer the pier after volunteering for Morrow.
export const volunteerPierWindow='pier-after-volunteer-report'
export const freePierWindow='west-pier-volunteer'
export const offersFreePier=(seed,replacement)=>seed===7&&replacement
export const collectedFreePier=c=>c.mission==='explore'&&c.events.includes(freePierWindow)&&
  Number.isInteger((c.secondReport??c.ending)?.collectedAt)

function pendingSupplies(s){
  const c=s.battle?.career
  if(s.result||s.time>pierSite.due)return
  if(c?.freePier&&!c.pickup)return pierSite
  if(c?.survey?.at&&c.morrowWindow&&!c.legacy&&!c.suppliesAt&&
    (c.mission==='survey'||c.volunteerPier&&c.survey.volunteeredAt)){
    return pierSite
  }
  if(c?.mission==='recovery'&&c.pickup.at&&!c.suppliesAt)return pierSite
}
// At 28 kn with the strongest favourable current Sable covers less than
// 16 m per tick. Lark moves east 1 m per tick, so the circle around her
// closing position also contains every possible earlier interception.
function reachable(s,site){
  const remaining=site.due-s.time
  const x=site===pierSite?site.x:site.x+remaining
  return Math.hypot(s.x-x,s.y-site.y)<=site.radius+remaining*16
}

export function optionalSupplies(s){
  const site=pendingSupplies(s)
  if(site&&reachable(s,site))return site
}
export function canTakeSupplies(s){
  const p=optionalSupplies(s)
  return !!p&&Math.hypot(s.x-p.x,s.y-p.y)<=p.radius
}
export const mailSite=time=>({name:'Lark',cargo:'Island mail',x:500+time,y:2500,radius:400,due:pickupDue('onward')})
function pendingMail(s){
  const c=s.battle?.career
  if(c?.mission==='explore'&&c.larkSailing&&!c.pickup&&!s.result&&s.time<=pickupDue('onward'))return mailSite(s.time)
}
export function optionalMail(s){
  const site=pendingMail(s)
  if(site&&reachable(s,site))return site
}
export function pickupBlocker(s){
  const site=pendingSupplies(s)??pendingMail(s)
  if(!site||reachable(s,site))return ''
  const distance=Math.ceil(Math.hypot(s.x-site.x,s.y-site.y))
  const reason=site.name+' out of reach · '+distance+' m away · Pickup closes at '+utc(site.due)+' UTC'
  return s.battle.career.mission==='recovery'?reason+'. No pier assist. Deliver the recorder for assignment credit.':reason
}
export function canTakeMail(s){
  const p=optionalMail(s)
  return !!p&&Math.hypot(s.x-p.x,s.y-p.y)<=p.radius
}
export function missedPickup(career){
  const due=pickupDue(career.mission)
  const report=career.secondReport??career.ending
  return !!due&&report?.collectedAt===null&&(career.secondReport?.time??ceasefireAt)>=due
}

export const surveySite={x:1000,y:2500,radius:500,due:1200}
export const surveySeconds=60
export const volunteerFrom=180
export const volunteerUntil=surveySite.due-surveySeconds
export function surveyWindowOpen(s){
  const c=s.battle?.career
  return !!(c?.morrowWindow&&s.battle.c.seed===8&&c.mission==='explore'&&!c.survey&&!s.result&&
    s.time>=volunteerFrom&&s.time<=volunteerUntil)
}

// Estimate distance optimistically, then check braking separately. Even at the latest
// start the first slow sample can be taken on the next tick. All current
// profiles add at most 1.69 kn along the layer plus 0.47 kn across it.
export function canVolunteer(s){
  return surveyWindowOpen(s)&&!surveyBlocker(s)
}
export function surveyBlocker(s){
  const travel=volunteerUntil-s.time
  const accelerating=Math.min(travel,Math.floor((28-s.speed)/.5))
  const speedSum=accelerating*(s.speed+.25*(accelerating+1))+(travel-accelerating)*28
  const reach=(speedSum+4+(travel+1)*2.16)*.514444
  const distance=Math.hypot(s.x-surveySite.x,s.y-surveySite.y)
  if(distance>surveySite.radius+reach)
    return 'Linden Roads · '+Math.ceil(distance)+' m · too far away to spend a full minute on site by 06:20 UTC.'
  // Immediate stopping order, using the same active cooling limit as step().
  let speed=s.speed
  for(let tick=0;speed>4&&tick<=travel;tick++)
    speed-=tick<s.battle.drive?.cooldown&&speed>8?1.5:.5
  return speed>4?'Too fast to slow to 4 kn and complete a full minute by 06:20 UTC.':''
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
  detail:'Sable’s report let the ferry carry passengers west. West exit reserved for Morrow 06:37–06:39 UTC.'}
const crossing={second:westStart,place:'West',title:'West reserved for Morrow',
  detail:'The ferry is crossing West. Return holds reset until 06:39 UTC.'}
const clear={second:westEnd,place:'West',title:'Morrow cleared West',
  detail:'Sable’s report let the ferry crew sail with the waiting passengers. West reopened.'}

const sailing=[sailed,crossing,clear],waiting=[held]
const timely=at=>at>0&&at<=surveySite.due
export function morrowSchedule(reportedAt){
  return timely(reportedAt)?sailing:waiting
}
const morrowSails=c=>c?.morrowWindow&&timely(c.survey?.at)
export function westReserved(s){
  return !!(morrowSails(s.battle?.career)&&s.time>=westStart&&s.time<westEnd)
}

// Q works in elapsed patrol seconds. Both notices refer to 19 June UTC,
// including for boats still at sea from the previous morning.
export function campaignClosure(s,outer){
  const c=s.battle?.career
  if(!c||c.legacy||morningTime(s)<0||outer&&!morrowSails(c))return
  const offset=c.ferry?nextMorning:0
  const start=offset+(outer?westStart:diversionAt)
  const end=offset+(outer?westEnd:reopenAt)
  if(end<=s.time||start>s.deadline)return
  return {start,end,source:outer?'Morrow':'North Haven',campaign:true}
}
export function morrowPosition(s){
  const c=s.battle?.career
  if(!morrowSails(c)||s.time<morrowDeparture||s.time>=westEnd)return null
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
