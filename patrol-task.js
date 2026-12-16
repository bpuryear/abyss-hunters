import {sealedHelm} from './helm-action.js'
import {clock} from './operations.js'
import {roster} from './breakwater.js'
import {inside} from './battle.js'
import {unlocked} from './withdrawal.js'
import {speedLimit} from './speed-limit.js'
import {waterReadout} from './integrity.js'
import {supportState,workrooms} from './support.js'
import {exitOffer} from './return-pilot.js'
import {laneReadout} from './watch-line.js'

const join=parts=>parts.filter(Boolean).join(' · ')
const countdown=seconds=>clock(Math.max(0,seconds)).replace(/^0/,'')
const due=(name,end,time)=>name+(end-time<=60?' '+countdown(end-time):
  (name==='Patrol'?' ends ':' due ')+clock(end))

// Read only posted times and work already in progress. The assignment
// countdown has its own place and must not displace the next report.
export function patrolTask(s,objective='',command){
  const b=s.battle, t=b.traffic, left=Math.max(0,s.deadline-s.time)
  const expired=b.expiredAt!=null, open=unlocked(b)
  const selected=t?.diverted?'alternate':'main'
  const reserved=b.exitBooking?.lane??b.cargo?.reservedLane
  const booked=t?.[reserved]
  const booking=booked?booked.name.replace(/ exit$/,'')+' booked · '+booked.hold+' s':''
  const lanes=t&&{main:laneReadout(s,'main'),alternate:laneReadout(s,'alternate')}
  const lane=lanes?.[selected]
  const hold=b.plan?.seconds??0
  const short=left<s.goal.hold-hold
  const active=b.assignmentDue!=null&&!open
  const patrol='Patrol '+clock(left)+' left'
  const assignment=active?due('Assignment',b.assignmentDue,s.time):''
  let task=objective.split('\n')[0]||roster[b.index]?.task||s.goal.name
  const sealed=sealedHelm(s)
  const station=sealed&&(command?.station||b.duty.boarding==='waiting')
  if(sealed&&(!open||station))task=command?.title??'Orders at 01:00'
  else if(b.reports166||sealed){
    task=expired?'Free patrol':open?'Return via '+s.goal.name:roster[b.index].task
    if(!open&&inside(s))task+=' · Hold locked'
    if(open&&lane?.closed&&inside(s))task=s.goal.name+' closed'
    if(hold)task='Hold '+s.goal.name+' · '+hold+'/'+s.goal.hold+' s'
  }
  const detail=sealed&&open&&!hold?s.goal.hold+' s hold':''
  const deadline=join([station?command?.text:detail,active&&b.assignmentDue<s.deadline?assignment:
    expired&&left>60&&!short?'Optional return · '+s.goal.name:due('Patrol',s.deadline,s.time),booking])

  const work=[]
  const add=(label,seconds)=>{
    if(seconds>0&&seconds<=left)work.push({seconds,text:label+' in '+seconds+' s'})
  }
  if(b.observation)add('Report',b.observation.until-s.time)
  if(b.pending)add('Impact',b.pending-s.time)
  const i=b.support?.active
  const support=i>=0&&supportState(s,i)
  if(support&&!support.blocked)add(workrooms[i],support.remaining)
  const patch=b.patch?.remaining
  const limit=speedLimit(s)
  const water=waterReadout(b.own,s.repairing,b.pumping)
  const restrictions=[
    b.pressure?.grounded?'Grounded':s.damage,
    water.urgent&&(water.trend==='Holding'?'Leak contained':'Water '+water.level+' '+water.trend.toLowerCase()),
    b.own.trim&&'Depth locked', b.own.helm&&'Slow turns',
    s.repairing?join([b.own.drive&&'Drive limited','Repair '+s.repairing+' s']):
      limit.cause&&join([limit.cause+' max '+limit.max+' kn',patch&&patch+' s']),
    short&&'Too little time to exit',
    expired&&'Assignment expired · Patrol continues'
  ].filter(Boolean)
  const offer=exitOffer(s)
  const routes=lanes?[selected,selected==='main'?'alternate':'main'].map(key=>
    join([key===selected?'Selected':'Alternate',lanes[key].title,key===reserved&&'Booked',
      'Hold '+t[key].hold+' s',lanes[key].text])):[]
  work.sort((a,b)=>a.seconds-b.seconds)
  const orders=[
    objective||task, command&&join([command.title,command.text]),
    join([assignment,patrol]), ...restrictions,
    ...routes, offer&&'Booking closes '+clock(offer.until),
    s.repairing&&(b.repairResume?'16 kn queued':'Stay stopped after repair'),
    expired&&'Returning via either exit gives no assignment credit.',
    support?.blocked&&workrooms[i]+' blocked', ...work.map(job=>job.text)
  ].filter(Boolean).join('\n')
  const forecast=sealed&&!station?command?.text:''
  const next=work[0]?.text??forecast??''
  return {task,deadline,next,exception:join(restrictions.slice(0,2)),orders}
}
