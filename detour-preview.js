import {forecast,order} from './sim.js'
import {clock} from './operations.js'

export function previewDetour(s,point){
  if(!s?.single||!s.battle?.traffic||s.result)return null
  // The waypoint order edits helm fields, battle guidance and the log.
  // forecast() isolates the moving boat and its subsystems internally.
  const clone={...s,battle:{...s.battle},log:[]}
  if(!order(clone,'waypoint',point))return null
  return {current:forecast(s),proposed:forecast(clone),speed:clone.targetSpeed}
}

export function entryText(s,projection){
  if(Number.isFinite(projection?.arrival))return clock(s.time+projection.arrival)
  const end=s.battle?.bluewater?s.deadline:Math.min(s.time+360,s.deadline)
  return 'No entry by '+clock(end)
}

// Keep proposed manual turns out of the live helm and its input journal.
export function previewHeading(s,bearing){
  if(!s?.single||s.result||!Number.isFinite(bearing))return null
  const clone={...s,battle:{...s.battle},log:[]}
  order(clone,'heading',Math.round(bearing))
  return {heading:clone.targetHeading,proposed:forecast(clone)}
}
