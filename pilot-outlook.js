import {boardingEnd} from './patrol-duty.js'
import {order,forecast,stoppedPreview} from './sim.js'

// Both routes begin at departure. The pilot changes the hold only after
// boarding. The entry tick counts as the first second of a clear hold.
export function pilotOutlook(s,outer,kn=16){
  function finish(trial,hold){
    if(!!trial.battle.traffic.diverted!==outer)order(trial,'divert')
    if(trial.battle.waypoint)order(trial,'waypoint',null)
    if(!trial.battle.guided)order(trial,'guide')
    order(trial,'speed',kn)
    const {arrival}=forecast(trial)
    return arrival&&trial.time+arrival+hold-1
  }
  return {now:finish(structuredClone(s),s.battle.traffic[outer?'alternate':'main'].hold),
    later:finish(stoppedPreview(s,boardingEnd),12)}
}
