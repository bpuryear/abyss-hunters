import {confirmedSunk} from './report-events.js'
import {holdingFire} from './escort-response.js'
import {warOrders,targets,patrolTargets,optionalTargetLine} from './war-patrol.js'
import {utc,optionalSupplies,canTakeSupplies,mailSite,canTakeMail,reliefResponder,patrolArea,diversionAt,reopenAt,morningTime,ceasefireAt,canVolunteer,surveyWindowOpen,volunteerFrom,eastReserved,surveySeconds,morrowSchedule,westReserved,westEnd} from './captain-calendar.js'
import {clock} from './operations.js'

export const warMissions=Object.keys(warOrders)
// Completing a named order and being allowed to engage are separate decisions.
export const warTarget=(mission,id)=>Object.hasOwn(targets,id)&&(mission==='sweep'||warOrders[mission]?.id===id)

// Only the current two-patrol rules permit secondary targets. Replays
// predating service use their original restrictions.
export function secondaryTarget(b,id){
  const mission=b.career.mission
  return !!(Object.hasOwn(b,'incoming')&&!b.career.legacyStores&&warMissions.includes(mission)&&
    Object.hasOwn(targets,id)&&!warTarget(mission,id))
}

// Orders establish eligibility. Only confirmed losses retire a listed target.
export function remainingPatrolTargets(s){
  const b=s.battle
  return patrolTargets(b.career).filter(id=>
    (warTarget(b.career.mission,id)||secondaryTarget(b,id))&&!confirmedSunk(s,id))
}

export function battleObjective(s,showRestriction=true){
  const {task,optionalTargets,objective}=careerTask(s)
  if(objective&&!showRestriction)return objective
  return optionalTargets?task+' · '+optionalTargets:task
}

export function weaponBrief(s){
  const b=s.battle
  if(holdingFire(b)){
    const warning=b.flight?.phase==='hunt'?' Helicopter still hunting.':
      b.response?.withdrawn&&!b.response.outcome?' Depth charges still incoming.':''
    return ['Sable · Hold fire until port.'+warning]
  }
  const remaining=remainingPatrolTargets(s)
  if(!remaining.length)return [patrolTargets(b.career).length?
    'All listed targets confirmed sunk. Return to Faslane.':'No enemy vessels are listed for this patrol.']
  const surface=remaining.includes('C05')
  const vls=b.vlsSpent?'VLS spent.':surface?'VLS can damage Kelda once per patrol.':'Petrel · Torpedoes only.'
  if(!b.ammo&&(!surface||b.vlsSpent))return ['No compatible rounds remain. Return to Faslane.']
  const lost=patrolTargets(b.career).find(id=>confirmedSunk(s,id))
  const outcome=lost?targets[lost].name+' confirmed sunk. ':''
  const torpedoes=!b.ammo?'':b.career.heavySpent?'Two Single hits sink an undamaged vessel. ':
    'Two Single hits or one Heavy hit sink an undamaged vessel. Heavy is shared across both patrols. '
  return [
    outcome+'Request a report in Contacts and select a listed hostile. Reports last three minutes. Updating a track takes 12 seconds.',
    'Prepare a round in Sable’s Weapons station. Resume time for the crew, then launch or stand down. Inspecting another contact keeps your order intact.',
    torpedoes+vls+' Press W to track a weapon or view its impact. Home returns to Sable.'
  ]
}

const talksAt=ceasefireAt-300
export function statementNotice(s){
  const t=morningTime(s)
  if(s.battle.career.legacy||t<talksAt||t>=ceasefireAt)return ''
  return 'Reykjavík statement expected '+utc(ceasefireAt)+' UTC · '+clock(ceasefireAt-t)
}

// A captain can help on a free patrol. The responder depends on who
// actually reached the passenger transfer, independent of the brief.
export function advanceCareer(s){
  const c=s.battle.career,f=c.ferry
  if(c.war)return
  const t=morningTime(s)
  if(f&&t===1)return '19 June · 06:00 UTC. Sable is still on first patrol. The next departure has passed.'
  if(f&&t===ceasefireAt)return 'Reykjavík accord ratified. Return to Faslane to record your patrol.'
  if(!c.legacy){
    if(t===diversionAt-120)return 'North Haven diversion. East exit closes 06:30–06:35 UTC. West remains available.'
    if(t===diversionAt)return 'Diverted traffic closed East exit. Wait until 06:35 UTC or use West.'
    if(t===reopenAt)return 'North Haven traffic clear. East exit reopened.'
    if(t===talksAt)return 'Reykjavík talks resume. Joint statement expected at '+utc(ceasefireAt)+' UTC.'
  }
  if(!f){
    if(s.time===volunteerFrom&&canVolunteer(s))
      return '06:03 UTC · Morrow requests local weather. Volunteer in Orders or continue free patrol.'
    if(c.morrowWindow){
      const event=morrowSchedule(c.survey?.at).find(e=>e.second===s.time)
      if(event)return event.title+'. '+event.detail
    }
    if(c.survey){
      const site=c.survey
      if(site.at||s.time>site.due)return
      const previous=site.seconds
      const inside=Math.hypot(s.x-site.x,s.y-site.y)<=site.radius
      site.seconds=inside&&s.speed<=4?previous+1:0
      if(site.seconds===surveySeconds){
        site.at=s.time
        return 'Weather report sent to Morrow. Survey complete.'
      }
      if(s.time===site.due)return 'Weather window closed. No report sent. Continue at sea or return.'
      if(previous&&!site.seconds)return 'Weather survey reset. Stay inside the circle at 4 kn or less.'
      return
    }
    const p=c.pickup
    if(!p||p.at||s.time>p.due)return
    if(c.mission==='onward')p.x=mailSite(s.time).x
    if(Math.hypot(s.x-p.x,s.y-p.y)<=p.radius&&(!p.maxSpeed||s.speed<=p.maxSpeed)){
      p.at=s.time
      if(p.maxSpeed)return 'Weather recorder aboard. Return to port for delivery.'
      return p.cargo+' aboard from '+p.name+'. Return to port.'
    }
    if(s.time===p.due&&p.maxSpeed)return 'Recorder signal lost. Continue at sea or return to port.'
    if(s.time===p.due)return p.name+' transfer window closed. Continue at sea or return to port.'
    return
  }
  if(!f.responder&&s.time<=f.due&&Math.hypot(s.x-f.x,s.y-f.y)<=f.radius){
    f.responder='Sable'
    f.at=s.time
    return 'Morrow passengers transferred to Sable. '+(c.reliefAvailable?'Lark keeps her sailing.':'Lark remains unavailable.')
  }
  if(!f.responder&&s.time===f.due){
    f.responder=reliefResponder(c.reliefAvailable)
    f.at=s.time
    return c.reliefAvailable?'Lark took Morrow’s passengers. Her next sailing is cancelled.':'Morrow still needs assistance. No relief vessel available.'
  }
  if(s.time===1200){
    c.stormAt=s.time
    return 'Storm closes North Haven. Patrol exits unaffected.'
  }
}

// Public launch warnings outlive the contact report and the camera shot.
export function counterstrikeTask(s){
  const c=s.battle.career
  const danger=c?.war&&c.engagements.find(e=>e.enemyAt>s.time)
  if(danger&&secondaryTarget(s.battle,danger.id)&&!s.battle.secured){
    const threat=s.battle.response?'Depth charges':'Counterstrike'
    return {task:'Sink '+s.battle.rival,deadline:threat+' in '+clock(danger.enemyAt-s.time)}
  }
  if(danger)return {task:'Sink '+targets[danger.id].name,deadline:'Counterstrike in '+clock(danger.enemyAt-s.time)}
}

export function incompleteAssignment(b){
  return b.career?.war&&b.career.mission!=='sweep'&&!b.secured
}

export function returnProgress(s){
  const earned=s.battle.plan.seconds
  return earned?'Leaving circle resets hold · '+earned+' / '+s.goal.hold+' s':''
}

export function careerTask(s,closureTime=clock,returnCue){
  const b=s.battle,c=b.career,f=c.ferry
  if(westReserved(s)&&b.traffic.diverted)return {routeOnly:true,task:'West exit closed',deadline:'Morrow · '+closureTime(westEnd-s.time)+' left'}
  if(eastReserved(s)&&!b.traffic.diverted)return {routeOnly:true,task:'East exit closed',deadline:'Use West or wait '+closureTime(reopenAt-morningTime(s))}
  if(b.plan.seconds){
    if(incompleteAssignment(b))return {task:'Return with assignment incomplete',deadline:s.goal.name+' · '+returnProgress(s)}
    return {task:'Returning via '+s.goal.name,deadline:c.war?returnProgress(s):'Hold '+b.plan.seconds+' / '+s.goal.hold+' s'}
  }
  if(c.war){
    // Launch warnings and confirmed losses remain public after the live report expires.
    const danger=counterstrikeTask(s)
    const home=returnCue??s.goal.name+' · Circle hold '+s.goal.hold+' s'
    const losses=c.engagements.filter(e=>e.sunkAt>0&&e.sunkAt<=s.time)
    const assigned=losses.filter(e=>warTarget(c.mission,e.id))
    if(holdingFire(b)){
      const other=c.engagements.find(e=>e.id!=='C05'&&e.enemyAt>s.time)
      const completed=assigned.map(e=>targets[e.id].name).join(' and ')
      const objective=completed?completed+' sunk':losses.length?'Order incomplete':'Return'
      return {objective,task:objective+' · Hold fire',routeOnly:true,deadline:other?'Counterstrike in '+clock(other.enemyAt-s.time):home}
    }
    if(danger)return danger
    if(c.mission!=='sweep'&&!assigned.length)
      return {task:'Sink '+b.rival,routeOnly:true,deadline:home}
    const sunk=losses.map(e=>targets[e.id].name)
    if(sunk.length)return {task:sunk.join(' and ')+' sunk',routeOnly:true,deadline:home}
    const hunt=patrolTargets(c)
    return {task:hunt.length?'Free patrol · Return at will':'Return to Faslane',routeOnly:true,deadline:home,
      optionalTargets:optionalTargetLine(hunt)}
  }
  // The compact objective needs a destination. Orders has a row for it.
  const returnOrder={routeOnly:true,deadline:'Return via '+s.goal.name+' · '+s.goal.hold+' s'}
  if(!f){
    if(canTakeMail(s))return {mailOffer:true,task:'Lark alongside · Optional mail',deadline:'Orders while within 400 m'}
    if(canVolunteer(s))return {task:'Free patrol · '+patrolArea(c),deadline:'Optional survey · Open Orders'}
    if(surveyWindowOpen(s))return {task:'Free patrol · '+patrolArea(c),deadline:'Survey out of reach · Continue patrol'}
    if(c.survey){
      const {x,y,radius,due,seconds,at}=c.survey
      if(c.suppliesAt)return {task:'Report sent · Supplies aboard',...returnOrder}
      const pier=optionalSupplies(s)
      if(pier){
        const near=canTakeSupplies(s),meters=Math.ceil(Math.hypot(s.x-pier.x,s.y-pier.y))
        return {task:'Weather report sent',pierOffer:near?'In range':meters+' m away',
          deadline:near?'Pier in range · By 06:20 UTC':'Optional pier · '+meters+' m'}
      }
      if(at||s.time>=due)return {task:at?'Weather report sent':'Survey expired',
        ...returnOrder}
      const distance=Math.ceil(Math.hypot(s.x-x,s.y-y))
      return {task:distance>radius?'Linden survey · '+distance+' m':s.speed>4?'Slow to 4 kn or less':'Survey · '+seconds+' / '+surveySeconds+' s',
        deadline:'Within 500 m · ≤4 kn · '+clock(due-s.time)+' left'}
    }
    const p=c.pickup
    if(c.suppliesAt)return {task:'Recorder + supplies aboard',...returnOrder}
    const pier=optionalSupplies(s)
    if(pier){
      const near=canTakeSupplies(s),meters=Math.ceil(Math.hypot(s.x-pier.x,s.y-pier.y))
      if(c.freePier){
        if(near)return {task:'West Pier · Optional supplies',deadline:'Orders while within 400 m',pierOffer:'In range'}
        return {task:'Free patrol · '+patrolArea(c),...returnOrder,pierOffer:meters+' m away'}
      }
      return {task:'Weather recorder aboard',pierOffer:near?'In range':meters+' m away',
        deadline:near?'Pier in range · By 06:20 UTC':'Optional pier · '+meters+' m'}
    }
    if(p?.maxSpeed&&p.at)return {task:'Weather recorder aboard',routeOnly:true,deadline:'Hold '+s.goal.hold+' s at '+s.goal.name}
    if(p?.maxSpeed&&s.time<p.due){
      const d=Math.ceil(Math.hypot(s.x-p.x,s.y-p.y))
      return {task:d>p.radius?'Recorder · '+d+' m':'Slow to '+p.maxSpeed+' kn or less',
        deadline:'Within '+p.radius+' m · ≤'+p.maxSpeed+' kn · '+clock(p.due-s.time)+' left'}
    }
    if(p&&!p.at&&s.time<p.due)return {task:'Reach '+p.name+' · '+Math.ceil(Math.hypot(s.x-p.x,s.y-p.y))+' m',
      deadline:'Within 400 m · '+clock(p.due-s.time)+' left'}
    return {task:p?(p.at?p.cargo+' aboard':p.maxSpeed?'Recorder signal lost':'Transfer missed'):'Free patrol · '+patrolArea(c),
      ...returnOrder}
  }
  const distance=Math.ceil(Math.hypot(s.x-f.x,s.y-f.y))
  if(!f.responder&&c.mission==='ferry')
    return {task:'Reach Morrow · '+distance+' m',deadline:'Within 400 m · '+clock(f.due-s.time)+' left'}
  return {task:f.responder==='Sable'?'Passengers aboard':f.responder==='Lark'?'Lark covered Morrow':c.mission==='free'?'Free patrol · '+patrolArea(c):'Free patrol',
    ...returnOrder}
}
