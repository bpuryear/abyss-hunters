import {forecast,order} from './sim.js'
import {clock} from './operations.js'

import {passageWindows,projectHold} from './passage-window.js'

// Reuse the normal waypoint and speed orders in exactly the same sequence
// during preview, acceptance and journal playback.
export function commitDetour(s,point,choice,issue=order){
  if(!issue(s,'waypoint',point))return false
  if(s.targetSpeed!==choice.speed)issue(s,'speed',choice.speed)
  return true
}

export function detourOptions(s,point){
  if(!s?.single||!s.battle?.traffic||s.result)return []
  const draft={...s,battle:{...s.battle},log:[]}
  if(!order(draft,'waypoint',point))return []
  const current=forecast(s),schedule=passageWindows(s)
  const speeds=new Set([draft.targetSpeed])
  if(!s.repairing&&draft.battle.guided&&s.battle.bluewater){
    if(s.targetSpeed>0)speeds.add(s.targetSpeed)
    for(const speed of [12,16,22,28])speeds.add(speed)
  }
  return [...speeds].map(speed=>{
    order(draft,'speed',speed)
    const {projection:proposed,finish,noWindow,eta}=projectHold(draft,schedule)
    return {current,proposed,speed,finish,noWindow,eta,uncertain:schedule.unknown}
  })
}

export function previewDetour(s,point){
  return detourOptions(s,point)[0]??null
}

export function entryText(s,projection){
  if(Number.isFinite(projection?.arrival))return clock(s.time+projection.arrival)
  const end=projection?.until??(s.battle?.bluewater?s.deadline:Math.min(s.time+360,s.deadline))
  return 'No entry by '+clock(end)
}

// Keep proposed manual turns out of the live helm and its input journal.
export function previewHeading(s,bearing){
  if(!s?.single||s.result||!Number.isFinite(bearing))return null
  const clone={...s,battle:{...s.battle},log:[]}
  order(clone,'heading',Math.round(bearing))
  return {heading:clone.targetHeading,proposed:forecast(clone)}
}
