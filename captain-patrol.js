import {recorderSite,ferryDue,campaignSeeds,patrolArea,pickupDue,reliefScheduled,surveySite} from './captain-calendar.js'
import {startEncounter} from './planner.js'
import {switchRoute} from './traffic.js'

export function startCareerPatrol(mission,larkSailing=false,seed=7,morrowWindow=false,linden=false){
  if(!campaignSeeds.includes(seed))throw Error('Unknown campaign seed')
  if(!['ferry','free','onward','replacement','survey','explore','recovery'].includes(mission))throw Error('Unknown patrol')
  const s=startEncounter(seed,false,0,true,'ocean207-2','manual')
  const b=s.battle
  b.wake.automatic=true
  b.assigned='patrol'
  s.deadline=86400
  if(linden&&!['free','explore'].includes(mission))throw Error('Area requires free patrol')
  if(!linden&&['free','replacement','explore','recovery'].includes(mission))switchRoute(s)
  const service=morrowWindow?{morrowWindow:true}:{}
  if(mission==='recovery'){
    if(seed!==10)throw Error('No recorder on this route')
    b.rival=recorderSite.name
    b.career={mission,pickup:{...recorderSite}}
    b.assignmentDue=recorderSite.due
    return s
  }
  if(mission==='survey'){
    if(seed!==8)throw Error('No survey request')
    b.rival='Linden Roads'
    b.career={mission,...service,survey:{...surveySite,seconds:0}}
    b.assignmentDue=surveySite.due
    return s
  }
  if(mission==='explore'){
    b.career={mission,...service,larkSailing}
    if(linden)b.career.linden=true
    b.rival=patrolArea(b.career)
    b.assignmentDue=s.deadline
    return s
  }
  if(mission==='onward'||mission==='replacement'){
    const moving=mission==='onward'
    b.rival=moving?'Lark':'West Pier'
    b.career={mission,...service,pickup:{name:b.rival,x:moving?500:-1000,y:2500,radius:400,
      cargo:moving?'Island mail':'Supplies',due:pickupDue(mission)}}
    b.assignmentDue=b.career.pickup.due
    return s
  }
  b.rival='Morrow'
  b.career={mission,ferry:{x:1000,y:2500,radius:400,due:ferryDue},reliefAvailable:reliefScheduled(seed)}
  if(linden)b.career.linden=true
  b.assignmentDue=b.career.ferry.due
  return s
}
