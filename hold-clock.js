import {unlocked} from './withdrawal.js'
// An upper bound on available hold ticks under the currently posted terms.
// Neither time spent in the circle before clearance nor projected travel
// earns credit. A later closure or a changed hold can invalidate the margin.
export function holdClock(s){
  const b=s.battle
  if(!s.single||!b?.ocean112||s.result)return
  const credited=unlocked(b)?b.plan.seconds:0
  const needed=s.goal.hold-credited
  const left=s.deadline-s.time
  const margin=left-needed
  const lane=b.reports166?s.goal.name:b.traffic.diverted?'Outer':'North'
  const status=!unlocked(b)?'locked':credited?credited+'s credited':'unlocked'
  return {lane,needed,left,margin,status}
}
