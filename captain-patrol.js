import {startEncounter} from './planner.js'
import {switchRoute} from './traffic.js'

export function startCareerPatrol(mission){
  if(!['ferry','free'].includes(mission))throw Error('Unknown patrol')
  const s=startEncounter(7,false,0,true,'ocean207-2','manual')
  const b=s.battle
  b.wake.automatic=true
  b.assigned='patrol'
  b.rival='Morrow'
  b.career={mission,ferry:{x:1000,y:2500,radius:400,due:900},reliefAvailable:true}
  b.assignmentDue=b.career.ferry.due
  s.deadline=86400
  if(mission==='free')switchRoute(s)
  return s
}
