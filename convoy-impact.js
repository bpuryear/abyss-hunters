import {convoyAtOuter} from './traffic.js'
import {pilotTimes} from './return-pilot.js'
import {clock} from './operations.js'

export function pilotReservation(b){
  if(b.exitBooking)return b.traffic[b.exitBooking.lane].name+' booked'
  const lane=b.cargo?.reservedLane
  return lane?'Pilot fixed at '+b.traffic[lane].name:''
}

// An appointment is a deadline on watch duty only. Use public events
// instead of predicting the outcome from the scheduled arrival time.
export function pilotOutcome(b){
  if(!b.ocean111||b.exitBooking||b.cargo?.reservedLane||b.traffic.main.hold===b.traffic.alternate.hold)return ''
  if(b.transfer)return clock(b.transfer.time)+' · Fjord arrived alone. Exit waits swapped.'
  if(b.missedPilot)return clock(b.missedPilot.time)+' · Fjord missed the deadline. Exit waits unchanged.'
  const g=b.convoy
  if(g?.arrivedAt&&g.splitAt)return clock(g.arrivedAt)+' · Fjord arrived alone. Exit waits unchanged.'
  if(g?.arrivedAt&&g.waitAt)return clock(g.arrivedAt)+' · Fjord stayed with Bergen. Exit waits unchanged.'
  return ''
}

// Describe posted terms. A delay is neither a closure nor a predicted arrival.
export function convoyImpact(s,outcome=''){
  const b=s.battle
  if(!b?.civilianCrossing)return ''
  const g=b.convoy,t=b.traffic
  const occupant=convoyAtOuter(s)
  if(b.reports166){
    const exit=t.alternate.name
    const alert=occupant?occupant.name+' in '+exit+(t.diverted?' · Exit closed.':'.'):
      b.plan.seconds&&t.diverted?'A convoy entering '+exit+' restarts the timer.':''
    if(b.exitBooking)return [alert,pilotReservation(b),'Current waits · '+pilotTimes(t)].filter(Boolean).join('\n')
    if(outcome)return [alert,outcome,pilotTimes(t)].filter(Boolean).join('\n')
    if(alert)return alert
    if(g?.waitAt<=s.time)return 'Current waits · '+pilotTimes(t)
    if(g?.port197&&g.splitAt&&t.main.hold!==t.alternate.hold){
      if(b.transfer)return 'Pilot moved · '+pilotTimes(t)
      if(!g.arrivedAt&&!b.plan.seconds){
        const current='Current waits · '+pilotTimes(t)
        return current+'\nIf Fjord reaches the pilot alone\nEast '+t.alternate.hold+' s · West '+t.main.hold+' s'
      }
    }
    return exit+' · No convoy inside.'
  }
  const blocked=occupant&&t.diverted?occupant.name+' in West · Hold blocked.':''
  if(b.cargo?.reservedLane){
    const terms=pilotReservation(b)+'.\n'+pilotTimes(t)
    return blocked?blocked+'\n'+terms:terms
  }
  if(outcome)return [blocked,outcome,pilotTimes(t)].filter(Boolean).join('\n')
  if(blocked)return blocked
  if(!b.ocean111||t.main.hold===t.alternate.hold){
    const pace=g.splitAt?'Bergen now sets the pace. ':''
    if(!t.diverted)return pace+'Alternate · '+(occupant?occupant.name+' in West.':'No convoy in West.')
    return pace+(b.plan.seconds?'Convoy entry resets your West hold.':'West selected · No convoy in circle.')
  }
  const times=pilotTimes(t)
  if(b.transfer)return 'Fjord arrived solo. Holds swapped.\n'+times
  if(b.missedPilot)return 'Fjord missed '+clock(g.pilotAt)+'. Holds unchanged.\n'+times
  if(g.arrivedAt)return 'Pilot stayed. Holds unchanged.\n'+times
  if(b.plan.seconds)return 'Active hold protected from pilot swaps.\n'+times
  const due=b.ocean112&&b.duty?' by '+clock(g.pilotAt):''
  return 'Fjord solo at pilot'+due+' swaps holds.\nEast '+t.main.hold+' → '+t.alternate.hold+' s · West '+t.alternate.hold+' → '+t.main.hold+' s'+(due?'\nLate or together · holds unchanged.':'')
}
