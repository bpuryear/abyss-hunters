import {holdingFire} from './escort-response.js'
import {pickupBlocker,optionalSupplies,optionalMail,pierSite,campaignStamp,morningTime,utc,patrolUTC,patrolTraffic,canVolunteer,surveyWindowOpen,surveyBlocker,surveySite,volunteerUntil,diversionAt,reopenAt,westStart,westEnd} from './captain-calendar.js'
import {careerTask,incompleteAssignment,statementNotice} from './captain-watch.js'
import {watchStart,watchEnd,bookingEnd,bookingIssue,watchIssue,closing} from './cargo.js'
import {arrivalStatus} from './arrival-status.js'
import {sealedHelm,waypointControls} from './helm-action.js'
import {bookingDue,isPilot} from './permit104.js'
import {dutyText,recalled} from './patrol-duty.js'
import {clock} from './operations.js'
import {roster} from './breakwater.js'
import {inside} from './battle.js'
import {unlocked} from './withdrawal.js'
import {speedLimit} from './speed-limit.js'
import {breachRisk,waterReadout,crewAssignment} from './integrity.js'
import {supportState,workrooms} from './support.js'
import {exitOffer} from './return-pilot.js'
import {laneReadout} from './watch-line.js'

const join=parts=>parts.filter(Boolean).join(' · ')
const countdown=seconds=>clock(Math.max(0,seconds)).replace(/^0/,'')
const due=(name,end,time)=>name+(end-time<=60?' '+countdown(end-time):
  (name==='Patrol'?' ends ':' due ')+clock(end))

// A delivery is a success only after the captain accepts Arrival watch.
// The offer and the port close at different times.
function convoyTask(s){
  const b=s.battle,c=b.cargo
  if(!c)return {task:roster[b.index].task}
  const watching=c.watchAt!=null
  if(c.state==='Diverted'||c.state==='Stopped'){
    if(watching)return {task:'Watch failed · Withdraw in Orders'}
    return {task:c.state==='Diverted'?'Kelda diverted · File or withdraw':'Kelda stopped'}
  }
  if(c.state==='Delivered')return {task:'Delivered · Withdraw in Orders'}
  const task=watching?'Record Kelda at East Quay':'Prevent Kelda’s delivery'
  let offer=''
  if(!watching&&c.revisions&&s.time>=watchStart&&s.time<watchEnd){
    const issue=watchIssue(s)
    offer=issue?'Orders · '+issue:
      !bookingIssue(s)?'Pilot [W] · '+countdown(bookingEnd-s.time):
      'Arrival watch [W] · '+countdown(watchEnd-s.time)
  }
  return {task,detail:'Quay closes '+clock(closing),offer,waiting:c.state==='Waiting'&&c.message}
}

function dispatchTask(s){
  const {duty,convoy}=s.battle
  const distance=Math.ceil(Math.hypot(s.x-duty.x,s.y-duty.y))
  const bergen=duty.line!=null
  const pending=s.time<60,late=s.time>=180
  const outside=recalled(s)
  const task=pending?(bergen?'Bergen watch':'Handover pending'):
    late?'Stay within 900 m':(outside?'Beyond':'Within')+' 900 m at 03:00'
  const deadline=join([pending?'Orders at 01:00':late?'Until arrival or 04:00':'',distance+' m from start'])
  const next=bergen?'Bergen '+(duty.arrived?'crossed':outside?'held':
    Math.ceil(duty.line-convoy.members[1].y)+' m to line'):''
  return {task,deadline,next}
}

// The launch record survives loss of contact. Only a current report lets the
// captain associate that travelling weapon with a live target on the plot.
export function trackedTarget(s){
  const b=s.battle,shot=b.weapon
  if(shot&&b.seen164?.[shot.targetId]===true&&s.contacts.some(v=>v.id===shot.targetId))return shot.targetName
}

// Shared by the public patrol clock and the wartime Continue preview.
export function patrolWork(s){
  const b=s.battle,left=s.deadline-s.time
  const work=[]
  const add=(label,seconds,shown=false)=>{
    if(seconds>0&&seconds<=left)work.push({seconds,shown,text:label+' in '+seconds+' s'})
  }
  if(b.observation){
    const {station,id,until}=b.observation
    let label='Report'
    if(b.career?.war&&station){
      // Inspection can move to another contact while Sable updates this track.
      const track=station==='Track'&&b.seen164?.[id]===true&&s.contacts.find(v=>v.id===id)
      label=station==='Track'?join([track?.name,'Track update']):station+' report'
    }
    add(label,until-s.time)
  }
  // A live weapon has its own countdown on both chart and exterior.
  // Keep the entry in Orders and let a different job use the clock.
  if(b.pending){
    const shot=b.weapon?.end===b.pending?b.weapon:null
    let label='Impact'
    if(b.career?.war&&shot){
      // The pending report belongs to our launch, even while Sonar is
      // warning of a different torpedo. Never predict its outcome.
      const weapon=shot.type==='vls'?'VLS in flight':'Your torpedo'
      const target=trackedTarget(s)??'Track expired'
      label=join([weapon,target,'Report'])
    }
    add(label,b.pending-s.time,!!shot)
  }
  const i=b.support?.active
  const support=i>=0&&supportState(s,i)
  if(support&&!support.blocked)add(workrooms[i],support.remaining)
  work.sort((a,b)=>a.seconds-b.seconds)
  return {work,blockedRoom:support?.blocked&&workrooms[i]}
}

// Read only posted times and work already in progress. The assignment
// countdown has its own place and must not displace the next report.
export function patrolTask(s,objective='',command,projection){
  const b=s.battle, t=b.traffic, left=Math.max(0,s.deadline-s.time)
  const expired=b.expiredAt!=null, open=unlocked(b)
  const selected=t?.diverted?'alternate':'main'
  const reserved=b.exitBooking?.lane??b.cargo?.reservedLane
  const booked=t?.[reserved]
  const booking=booked?booked.name.replace(/ exit$/,'')+' booked · '+booked.hold+' s':''
  const span=b.career?patrolTraffic(s):undefined
  const lanes=t&&{main:laneReadout(s,'main',span),alternate:laneReadout(s,'alternate',span)}
  const lane=lanes?.[selected]
  const hold=b.plan?.seconds??0
  const short=left<s.goal.hold-hold
  const active=b.assignmentDue!=null&&!open
  const patrol='Patrol '+clock(left)+' left'
  const assignment=active?due('Assignment',b.assignmentDue,s.time):''
  let task=objective.split('\n')[0]||roster[b.index]?.task||s.goal.name
  const sealed=sealedHelm(s),waypoints=waypointControls(s)
  const pilot=isPilot(b.duty)?b.duty:null
  const choosing=pilot&&(!pilot.permit||bookingDue(s))
  const review=pilot?.mode==='exchange'&&pilot.permit==='north'&&!pilot.confirmed
  const dispatch=waypoints&&b.duty&&!open&&!choosing?dispatchTask(s):null
  const station=sealed&&(command?.station||b.duty.boarding==='waiting')
  const convoy=b.kelda145&&!open?convoyTask(s):null
  if(choosing)task=review?'Review East booking':'Choose a pilot'
  else if(dispatch)task=dispatch.task
  else if(convoy)task=convoy.task
  else if(sealed&&(!open||station))task=command?.title??'Orders at 01:00'
  else if(b.reports166||sealed||waypoints){
    task=expired?'Free patrol':open?'Return via '+s.goal.name:roster[b.index].task
    if(!open&&inside(s))task+=' · Hold locked'
    if(b.withdrawnAt!=null)task='Withdraw via '+s.goal.name
    if(open&&lane?.closed&&inside(s))task=s.goal.name+' closed'
    if(hold)task='Hold '+s.goal.name+' · '+hold+'/'+s.goal.hold+' s'
  }
  // The selected circle can be closed even with no identified contact.
  // Only the patrol clock can award seconds or declare a return.
  const incomplete=incompleteAssignment(b)
  const returnCue=b.career?.war&&(lane?.closed?s.goal.name+' · Hold blocked':
    inside(s)?s.goal.name+' · In circle · 0 / '+s.goal.hold+' s':
    (incomplete&&!holdingFire(b)?'Or return':'Return')+' · Hold '+s.goal.name+' circle · 0 / '+s.goal.hold+' s')
  const career=b.career&&careerTask(s,clock,returnCue)
  if(career)task=career.task
  const detail=convoy?.detail||((sealed||waypoints)&&open&&!hold&&!booking?s.goal.hold+' s hold':'')
  const decision=choosing?(s.time<60?'East or West at 01:00':'Orders · '+(review?'Keep East or switch West':'Book East or West')):''
  const deadline=career?.deadline||decision||dispatch?.deadline||join([station?command?.text:detail,active&&b.assignmentDue<s.deadline?assignment:
    expired&&left>60&&!short?'Optional return · '+s.goal.name:due('Patrol',s.deadline,s.time),booking])

  const {work,blockedRoom}=patrolWork(s)
  const patch=b.patch?.remaining
  const limit=speedLimit(s)
  const water=waterReadout(b.own,s.repairing,b.pumping)
  const draining=b.strain&&!water.leak&&water.trend==='Falling'
  const progress=draining&&'Water '+water.level+' · Draining'
  const limitLine=limit.cause==='Pump'?'Pumps limit speed to '+limit.max+' kn':
    limit.cause&&join([limit.cause+' max '+limit.max+' kn',!b.career?.war&&patch&&patch+' s'])
  // Pumps can arrest a leak while the water already aboard is still critical.
  const critical=water.badge==='Critical'
  const reading=progress||(water.label==='Contained'?'Leak contained':'Water '+water.level+' '+water.trend.toLowerCase())
  const flood=water.urgent&&(critical?'Critical · '+reading:reading)
  const fatal=waypoints&&!b.bluewater&&breachRisk(b.own)&&'Breach fatal'
  const job=b.career?.war&&crewAssignment(s)
  const restrictions=[
    b.pressure?.grounded?'Grounded':s.damage,
    flood,fatal,
    job&&join([s.repairing&&'Engines locked',job]),
    b.own.trim&&'Depth locked', b.own.helm&&'Slow turns',
    s.repairing?join([b.own.drive&&'Drive limited',!job&&'Repair '+s.repairing+' s']):
      limitLine,
    short&&'Too little time to exit',
    expired&&'Assignment expired · Patrol continues',
    !water.urgent&&progress
  ].filter(Boolean)
  const offer=exitOffer(s)
  const showBoth=!pilot||choosing
  const exits=showBoth?[selected,selected==='main'?'alternate':'main']:[selected]
  const routes=lanes?exits.map(key=>{
    if(b.career?.war){
      const route=(key===selected?'Return via ':'Alternate · ')+lanes[key].title
      const terms=join([key===reserved&&'Booked for Sable','Hold '+t[key].hold+' s'])
      return route+' · '+terms+'\n'+lanes[key].text
    }
    if(career&&key===selected){
      const route=join(['Return via '+lanes[key].title,key===reserved&&'Booked','Hold '+t[key].hold+' s'])
      return route+(lanes[key].closed?'\n':' · ')+lanes[key].text
    }
    return join([pilot?(key===selected&&pilot.permit?'Booked':''):key===selected?'Selected':'Alternate',
      lanes[key].title,pilot&&'By '+clock(key==='main'?pilot.northClose:pilot.outerClose),key===reserved&&'Booked',
      'Hold '+t[key].hold+' s',lanes[key].text])
  }):[]
  const leg=waypoints&&projection?join([b.waypoint&&(b.waypoint.stop?'Brake at W1':'Via W1'),
    !pilot&&s.goal.name,arrivalStatus(s,projection,inside(s),false)]):''
  // The drill's return hold is already listed alongside the selected exit.
  const drill=waypoints&&!b.kelda145
  const summary=choosing?join([task,decision]):dispatch?join([dutyText(s),leg]):
    drill?join([task,leg]):[objective||task,leg].filter(Boolean).join('\n')
  const optional=canVolunteer(s),mail=optionalMail(s)
  const morning=career&&morningTime(s)
  const orders=[
    career&&campaignStamp(s),
    summary,
    career?.optionalTargets,
    command&&join([command.title,command.text]),
    optional?'Linden Roads · '+Math.ceil(Math.hypot(surveySite.x-s.x,surveySite.y-s.y))+' m away':career?career.mailOffer||career.pierOffer||career.routeOnly?'':career.deadline:join([assignment,patrol]), drill?join(restrictions):restrictions.join('\n'),
    b.career?.ferry&&(!b.career.ferry.responder?'Morrow · 06:15 UTC':b.career.ferry.responder==='Lark'?'Lark missed her sailing.':''),
    career&&pickupBlocker(s),
    career?.pierOffer&&'West Pier · '+career.pierOffer,
    optionalSupplies(s)&&'Optional · Take supplies within '+pierSite.radius+' m of West Pier by '+utc(pierSite.due)+' UTC. Deliver to Faslane for one '+(b.career.freePier?'free patrol':'West Pier')+' assist.',
    mail&&'Lark · '+Math.ceil(Math.hypot(s.x-mail.x,s.y-mail.y))+' m away',
    mail&&'Take mail within '+mail.radius+' m of Lark by '+utc(mail.due)+' UTC. Deliver in port for one assist or sail on without it.',
    !optional&&surveyWindowOpen(s)&&surveyBlocker(s),
    optional&&(s.time===volunteerUntil?'Last start now · Finish at 06:20 UTC':'Start by 06:19 UTC ('+clock(volunteerUntil-s.time)+' left). Automatic report due by 06:20 UTC.'),
    optional&&'Stay within 500 m at 4 kn or less for 60 s. Morrow then sails and reserves West 06:37–06:39 UTC. Your helm and exit stay unchanged.',
    career&&statementNotice(s),
    b.career?.suppliesAt&&(b.career.survey?'Survey credited. Deliver supplies to Faslane for one West Pier assist.':
      'Return to Faslane to deliver both cargoes and earn the West Pier assist.'),
    incomplete&&'You may return with the objective incomplete.',
    ...routes,
    b.career?.war?'Stay inside the gold circle. Leaving, switching exits or traffic resets the hold.':career&&'Traffic resets exit holds.',
    career&&!b.career.legacy&&morning>=0&&morning<diversionAt&&
      'Later · East closed '+utc(diversionAt)+'–'+utc(reopenAt)+' UTC',
    b.career?.morrowWindow&&b.career.survey?.at&&s.time<westStart&&
      'Later · West closed '+utc(westStart)+'–'+utc(westEnd)+' UTC · Morrow',
    offer&&(career?'Optional 90 s exit booking before '+patrolUTC(s,offer.until,true)+' UTC':'Booking closes '+clock(offer.until)),
    s.repairing&&(b.repairResume?'16 kn queued':'Stay stopped after repair'),
    expired&&'Returning via either exit gives no assignment credit.',
    blockedRoom&&blockedRoom+' blocked', ...work.map(job=>job.text)
  ].filter(Boolean).join('\n')
  const forecast=sealed&&!station?command?.text:''
  const held=waypoints&&b.bluewater&&!b.civilianCrossing&&blockedRoom&&blockedRoom+' · Water hold'
  const pilotNext=choosing?'':review?'East review at 02:00':
    pilot&&open&&!s.targetSpeed&&!hold&&!inside(s)&&!s.repairing?'Set speed to depart':''
  const next=pilotNext||dispatch?.next||convoy?.offer||work.find(job=>!job.shown)?.text||held||forecast||(dispatch||choosing?'':leg)
  // The helm already shows the changing water cap. Keep it in full Orders.
  const alerts=restrictions.filter(line=>{
    // The crew call carries the patch countdown even during a hunt.
    if(job&&patch&&line===job)return false
    if(draining&&limit.cause==='Water'&&line===limitLine)return false
    return water.urgent||line!==progress||!convoy?.waiting
  })
  const strip=alerts.slice(0,2)
  const driveIndex=limit.cause==='Drive'?strip.indexOf(limitLine):-1
  if(driveIndex>=0)strip[driveIndex]='Damaged drive · '+limit.max+' kn max'
  const floodDanger=critical||!!fatal||water.trend==='Rising'
  return {task,deadline,next,floodDanger,floodWarning:join([flood,fatal]),exception:join(strip)||convoy?.waiting||'',orders}
}
