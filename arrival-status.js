import {clock} from './operations.js'

// Arrival is the first crossing of the circle, even on an oblique course.
export function exitDistance(remaining){
  if(remaining<=0)return 'Inside'
  if(remaining<1000)return Math.ceil(remaining)+' m'
  return (remaining/1000).toFixed(2)+' km'
}

export function arrivalStatus(s,projection,onStation,offDepth){
  const b=s.battle
  // The hull can still be touching bottom on the tick an ascent is ordered.
  if(b.pressure?.grounded)return 'Grounded'
  const drifting=b.current&&!s.speed&&!s.targetSpeed
  const {warning,arrival,stoppedAt}=projection
  // Inside the circle, forecast arrival can just be another tick on station.
  if(b.pressure&&warning&&(onStation||!arrival||warning.t<=arrival)&&(!stoppedAt||warning.t<=stoppedAt))
    return warning.name==='Seabed'?'Grounding risk':
      warning.name==='Storm damage'&&!s.damage?'Storm risk':warning.name
  if(b.coast165&&b.coastStop&&!s.speed)return 'Shore stop'
  if(drifting&&!onStation&&arrival)return 'Drift ETA '+clock(s.time+arrival)
  if(drifting)return onStation?'Drifting inside':'Drifting'
  if(onStation)return offDepth?'Outside depth range':'On station'
  if(!s.targetSpeed)return s.speed>0?'Slowing':'Stopped'
  if(b.waypoint?.stop)return stoppedAt?(b.current?'0 kn at ':'At rest ')+clock(s.time+stoppedAt):projection.interruption??(projection.until?'No stop in 10 min':'No stop by deadline')
  if(projection.arrival)return 'ETA '+clock((s.single?s.time:0)+projection.arrival)
  if(projection.interruption)return projection.interruption
  if(b.bluewater){
    if(projection.until)return 'No entry in 10 min'
    if(b.reports166)return 'Won’t reach exit'
    return b.guided?'Late at this speed':s.single?'No ETA':'Manual helm'
  }
  if(s.deadline-s.time>360)return 'No entry in 6 min'
  if(!b.assigned)return 'No entry by relief'
  if(s.single&&!b.guided)return 'Current course misses deadline'
  return b.guided?'Too late at current speed':'No entry before deadline'
}
