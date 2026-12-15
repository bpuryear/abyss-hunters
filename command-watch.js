import {clock} from './operations.js'
import {projectHold,passageWindows} from './passage-window.js'
import {speedLimit} from './speed-limit.js'

// During a return the camera, report and helm can have three different
// subjects. This line always follows the controlled boat and current orders.
export function commandWatch(s){
  const b=s.battle
  if(!s.single||!b?.ocean112||b.duty?.mode!=='sealed'||!b.secured||s.result)return
  const schedule=passageWindows(s)
  const {projection,finish,eta,noWindow}=projectHold(s,schedule)
  const lane=b.traffic.diverted?'Outer':'North'
  const helm=b.guided?'Auto':'Manual'
  const limit=speedLimit(s)
  const speed=s.repairing?(b.repairResume?'16 kn at '+clock(s.time+s.repairing):'Repair · '+s.repairing+'s'):
    s.targetSpeed>limit.max?limit.max+' kn limit':s.targetSpeed+' kn set'
  const title='Sable · '+helm+' · '+speed
  const hazard=projection.warning
  let detail,tone='normal'
  if(hazard&&(!finish||s.time+hazard.t<=finish)){
    detail='Check depth · '+clock(s.time+hazard.t)
    tone='warning'
  }else if(!eta){
    detail='No entry by '+clock(s.deadline)
    tone='warning'
  }else if(noWindow){
    detail='No hold by '+clock(s.deadline)
    tone='warning'
  }else if(schedule.unknown){
    detail='Traffic uncertain'
    tone='uncertain'
  }else{
    detail='Est. hold end '+clock(finish)
    if(s.deadline-finish<=30)tone='tight'
  }
  return {projection,title,text:lane+' · '+detail,tone}
}
