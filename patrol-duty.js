import {applySchedule,isPilot} from './permit104.js'
// Orders are derived from the departure and simulation clock. No extra
// timers need to be saved when a player retries on a dispatch boundary.
const radius=900
const distance=s=>Math.hypot(s.x-s.battle.duty.x,s.y-s.battle.duty.y)
// A sealed departure replays the same dispatch without consuming simulation
// randomness or exposing the revision in the opening frame.
export function recalled(s){
  const mode=s.battle.duty.mode
  if(s.time<60)return false
  if(mode==='queue')return !s.battle.duty.arrived
  if(mode!=='sealed')return mode==='recall'
  const seed=s.battle.c.seed
  // An independent draw prevents the public pilot allocation revealing
  // the dispatch. Retain the old order stream for earlier journals.
  if(s.battle.ocean112){
    let x=seed^0x57415443
    x=Math.imul(x^(x>>>16),0x7feb352d)
    x=Math.imul(x^(x>>>15),0x846ca68b)
    return (x^(x>>>16))<0
  }
  return Math.imul(seed^(seed>>>16),0x9e3779b1)<0
}
const met=s=>(distance(s)<=radius)!==recalled(s)

export function setupDuty(s,mode){
  if(mode==='berth'||mode==='queue'||mode==='slot'||mode==='exchange'){
    const group=s.battle.convoy
    group.berthHold=mode==='queue'
    s.battle.duty={mode,x:s.x,y:s.y,line:group.members[1].y+500}
    if(isPilot(s.battle.duty)){
      Object.assign(s.battle.duty,{northClose:1005,outerClose:1215})
      s.battle.rival=mode==='exchange'?'Pilot exchange':'Pilot slots'
    }else s.battle.rival='Bergen watch'
    return
  }
  if(mode!=='relief'&&mode!=='recall'&&mode!=='sealed')return
  s.battle.duty={mode,x:s.x,y:s.y}
  s.battle.rival=mode==='sealed'?'Sealed orders':mode==='relief'?'Watch relief':'Early recall'
}

function waiting(s){
  return ['berth','slot','exchange'].includes(s.battle.duty.mode)&&!s.battle.duty.arrived&&s.time<240
}

export function dutyEvent(s){
  const duty=s.battle?.duty
  if(!duty||duty.handedAt)return ''
  if(duty.mode==='exchange'&&duty.revision){
    if(s.time===120)return duty.revision
    if(s.time===121)return duty.permit==='outer'?'Switched to Outer reach.':'Kept North passage.'
  }
  if(duty.line!=null){
    if(s.battle.secured&&s.time>s.battle.secured&&!(isPilot(duty)&&s.time===61))return ''
    if(isPilot(duty)){
      if(s.time===60)return duty.permit?s.battle.report:'Choose pilot slot · North or Outer'
      if(s.time===61&&duty.permit)return duty.permit==='north'?'North booked · Shore took the watch.':'Outer booked · Waiting for Bergen.'
      if(duty.permit==='north')return ''
    }
    if(s.time===60)return recalled(s)?
      'Bergen held by port · Clear 900 m from start by 03:00.':
      'Bergen under way · Stay within 900 m of start at 03:00.'
    if(duty.arrived===s.time&&s.time<180)return 'Bergen crossed the line · Stay within 900 m at 03:00.'
    if(s.time<180)return ''
    if(!met(s))return recalled(s)?
      'Departure missed. Bergen held, Sable still within 900 m.':
      'Watch missed. Sable left the 900 m station.'
    if(waiting(s))return s.time===180?'Bergen late · Stay within 900 m until arrival or shore relief at 04:00.':''
    const release=duty.arrived?'Watch transferred to Bergen':recalled(s)?
      'Port hold · Departure confirmed':'Bergen delayed · Shore watch took over'
    return release+' · Return via '+s.goal.name+'.'
  }
  const recall=recalled(s)
  if(s.time===60)return recall?
    'Recall · Handover cancelled. Be beyond 900 m from start at 03:00.':
    'Relief confirmed · Be within 900 m of start at 03:00.'
  if(s.time!==180)return ''
  if(!met(s))return recall?
    'Recall missed. Sable was still within 900 m of start at 03:00.':
    'Handover missed. Sable was beyond 900 m from start at 03:00.'
  return (recall?'Recall acknowledged':'Watch handed over')+' · Return via '+s.goal.name+'.'
}

// A relief pilot is available only during the scheduled dispatch pause.
export const boardingEnd=315
export function pilotOffer(s){
  const b=s.battle
  return !!(s.single&&b?.ocean112&&b.duty?.mode==='sealed'&&!s.result&&
    b.secured===180&&s.time===180&&!b.duty.boarding&&!recalled(s)&&
    !s.repairing&&!s.speed&&!s.targetSpeed&&b.traffic.main.hold!==b.traffic.alternate.hold)
}

export function updateDuty(s,report,finish){
  if(s.result||!s.battle?.duty)return
  const duty=s.battle.duty
  if(s.battle.secured){
    if(duty.boarding==='waiting'&&(s.targetSpeed||s.speed||distance(s)>radius||s.time>=boardingEnd)){
      const aboard=!s.targetSpeed&&!s.speed&&distance(s)<=radius
      duty.boarding=aboard?'aboard':'cancelled'
      duty.boardingEndedAt=s.time
      if(aboard){
        const b=s.battle
        b.traffic.main.hold=b.traffic.alternate.hold=b.plan.stops[0].hold=s.goal.hold=12
      }
      s.battle.report=aboard?'Pilot aboard · Both holds 12 s · Set speed to depart.':'Boarding cancelled · Original pilot schedule applies.'
      report(s,s.battle.report)
    }
    if(duty.mode==='exchange'&&duty.permit==='north'&&s.time===120){
      const seed=s.battle.c.seed
      applySchedule(s,Math.imul(seed^(seed>>>16),0x9e3779b1)<0)
      report(s,duty.revision)
    }
    return
  }
  if(duty.line!=null&&!duty.arrived&&s.battle.convoy.members[1].y>=duty.line)duty.arrived=s.time
  // The ledger replays the signing at the next sample. The live log
  // already received it when the captain chose a pilot.
  if(duty.permit&&s.time===61)return
  const message=dutyEvent(s)
  if(!message)return
  s.battle.report=message
  if(s.time>=180){
    // finish already writes its reason to the log.
    if(!met(s))return finish(s,'loss',message)
    if(!waiting(s))s.battle.secured=s.time
  }
  report(s,message)
}

export function dutyText(s){
  const duty=s.battle?.duty
  if(!duty)return ''
  if(duty.boarding==='waiting')return 'Pilot boarding · Stay stopped until 05:15. Moving cancels.'
  if(pilotOffer(s))return 'Watch complete · W for pilot or depart now.'
  if(duty.handedAt)return 'Shore took the watch · Hold '+s.goal.name+' for '+s.goal.hold+' s.'
  if(isPilot(duty)&&!duty.permit)return 'Pilot slots · Choose at 01:00 · North 16:45 or Outer 20:15'
  if(s.battle.secured)return 'Return Sable to '+s.goal.name+' · Hold '+s.goal.hold+' s while open.'
  if(s.time>=180&&(!waiting(s)||s.result))return dutyEvent(s)
  // Ceiling keeps a fractional metre outside the circle visibly outside.
  const range=Math.ceil(distance(s))+' m from start'
  if(duty.line!=null){
    const left=Math.ceil(duty.line-s.battle.convoy.members[1].y)
    const status=duty.arrived?'crossed':recalled(s)?'held':left+' m to line'
    const task=s.time>=180?'Stay inside 900 m until arrival or 04:00':s.time<60?'Orders at 01:00':(recalled(s)?'Beyond':'Within')+' 900 m at 03:00'
    return 'Bergen '+status+' · '+task+' · '+range
  }
  if(s.time<60)return 'Handover pending · Orders at 01:00 · '+range
  return (recalled(s)?'Recall · Beyond':'Relief · Within')+' 900 m at 03:00 · '+range
}
