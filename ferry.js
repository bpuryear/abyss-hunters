import {clock} from './operations.js'

// East Quay is off chart. The passenger ferry has its own timetable and
// cannot see Sable, the mission outcome or any future port reservation.
export function sailing(seed){
  const roll=Math.imul(seed^(seed>>>16)^0x41a57e,0x9e3779b1)>>>0
  const due=110+(roll>>>16)%246
  return {due,latest:due+45,duration:60+roll%91,state:'Due',at:0}
}

export function ferryNotice(seed){
  const f=sailing(seed)
  return 'Aster ferry due '+clock(f.due)+' · '+f.duration+' s berth'
}

export function ferryReport(f){
  if(f.state==='Due')return 'Aster ferry due '+clock(f.due)+' · '+f.duration+' s at East Quay. Will wait up to 45 s for Bergen.'
  if(f.state==='Holding')return 'Aster waiting for Bergen until '+clock(f.latest)+'. Then sails for West Pier.'
  if(f.state==='Berthed')return 'Aster at East Quay until '+clock(f.until)+'. Kelda must yield on approach.'
  if(f.state==='Rerouted')return 'Aster left for West Pier. Bergen still had priority at '+clock(f.at)+'.'
  return 'Aster cleared East Quay at '+clock(f.at)+'.'
}

export function portBusy(group){
  return group.members.some(v=>v.job==='Engine trouble')
}

export function advanceFerry(f,group,time){
  if(time<f.due||f.state==='Cleared'||f.state==='Rerouted')return
  if(f.state==='Berthed'){
    if(time<f.until)return
    f.state='Cleared'
  }else if(portBusy(group)){
    if(time>=f.latest)f.state='Rerouted'
    else if(f.state==='Holding')return
    else f.state='Holding'
  }else{
    f.state='Berthed'
    f.until=time+f.duration
  }
  f.at=time
  return ferryReport(f)
}
