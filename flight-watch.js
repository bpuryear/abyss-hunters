import {cancelledRound} from './escort-response.js'

const huntReport=['Fleet','Helicopter hunting submarines']
const huntTitle=huntReport.join(' · ')

// The off-screen assignment uses the same whole seconds as the convoy.
// The crew learns its purpose only from a later Fleet dispatch.
export function assignFlight(group,seed){
  return group?{id:group.assignment+'-flight',phase:'scheduled',recall:seed===10,
    investigate:seed===7,history:[]}:null
}

export function advanceFlight(f,time,incident){
  if(!f||f.phase==='departed')return
  if(time===136&&f.phase==='scheduled'){
    f.phase='overhead'
    return 'Helicopter overhead · Intent unknown.'
  }
  if(time===144&&f.phase==='overhead'){
    if(f.recall){
      f.phase='departed'
      return 'Helicopter departed · Fleet reports recall to another group.'
    }
    if(f.investigate&&incident==='hit'){
      f.phase='hunt'
      return huntTitle+'.'
    }
    f.phase='routine'
    return 'Fleet · Routine helicopter passage.'
  }
  if(time===181){
    f.phase='departed'
    return 'Helicopter departed.'
  }
}

export function flightTick(s,report){
  const b=s.battle,f=b.flight
  const line=advanceFlight(f,s.time,b.response?.outcome)
  if(!line)return
  // Retain the original wording when the rolling log overflows.
  f.history.push({time:s.time,line})
  report(s,line)
}

export function flightCall(s,reportOnly=false){
  const f=s.battle.flight
  if(!f||f.phase==='scheduled')return
  if(f.phase==='hunt'){
    const b=s.battle
    const auto=b.waypoint?.stop?'Auto brakes at W1.':b.waypoint?'Auto keeps W1.':'Auto to '+s.goal.name+'.'
    if(f.withdrawn)return ['Sable · Breaking off','Helicopter still hunting. Hold fire until port. '+(b.guided?auto:'Steer to '+s.goal.name+'.')]
    if(reportOnly)return huntReport
    const cost=b.pending?' Launched weapons continue.':cancelledRound(s)
    const helm=b.guided?auto:'You steer home.'
    return [huntTitle,'Break off for port? '+helm+' Hunt continues either way.'+cost,true]
  }
  // A filtered watch has the public phase but no dated departure history.
  if(f.phase==='departed'){
    const last=f.history?.at(-1)
    if(!last||s.time-last.time>=8)return
  }
  if(f.phase==='overhead')return ['Helicopter overhead','Intent unknown.']
  if(f.phase==='routine')return ['Fleet · Routine helicopter passage','No change to orders.']
  return ['Helicopter departed',f.recall?'Fleet reports recall to another group.':'No change to orders.']
}
