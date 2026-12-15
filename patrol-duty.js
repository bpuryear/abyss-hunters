// Orders are derived from the departure and simulation clock. No extra
// timers need to be saved when a player retries on a dispatch boundary.
const radius=900
const distance=s=>Math.hypot(s.x-s.battle.duty.x,s.y-s.battle.duty.y)
// A sealed departure replays the same dispatch without consuming simulation
// randomness or exposing the revision in the opening frame.
export function recalled(s){
  const mode=s.battle.duty.mode
  if(s.time<60)return false
  if(mode!=='sealed')return mode==='recall'
  const seed=s.battle.c.seed
  return Math.imul(seed^(seed>>>16),0x9e3779b1)<0
}
const met=s=>(distance(s)<=radius)!==recalled(s)

export function setupDuty(s,mode){
  if(mode!=='relief'&&mode!=='recall'&&mode!=='sealed')return
  s.battle.duty={mode,x:s.x,y:s.y}
  s.battle.rival=mode==='sealed'?'Sealed orders':mode==='relief'?'Watch relief':'Early recall'
}

export function dutyEvent(s){
  const duty=s.battle?.duty
  if(!duty)return ''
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

export function updateDuty(s,report,finish){
  if(s.result||s.battle?.secured)return
  const message=dutyEvent(s)
  if(!message)return
  s.battle.report=message
  if(s.time===180){
    // finish already writes its reason to the log.
    if(!met(s))return finish(s,'loss',message)
    s.battle.secured=s.time
  }
  report(s,message)
}

export function dutyText(s){
  const duty=s.battle?.duty
  if(!duty)return ''
  if(s.battle.secured)return 'Return Sable to '+s.goal.name+' · Hold '+s.goal.hold+' s while open.'
  if(s.time>=180)return dutyEvent(s)
  // Ceiling keeps a fractional metre outside the circle visibly outside.
  const range=Math.ceil(distance(s))+' m from start'
  if(s.time<60)return 'Handover pending · Orders at 01:00 · '+range
  return (recalled(s)?'Recall · Beyond':'Relief · Within')+' 900 m at 03:00 · '+range
}
