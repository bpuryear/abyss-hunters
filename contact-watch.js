import {holdingFire} from './escort-response.js'
// The report watch can revisit one public contact or search for another.
// Camera and inspection changes never redirect the assigned crew.
export const roundNames={single:'Single',heavy:'Heavy',vls:'VLS'}
export const updateSeconds=12
export function canUpdate(s,unit){
  const b=s.battle
  return !!(b.career?.war&&!s.result&&unit&&unit.role!=='Traffic'&&unit.kind!=='site'&&
    unit.loss!==2&&b.seen164[unit.id]===true)
}
export function reportSource(s,unit){
  const b=s.battle
  if(!b.career?.war||unit.role==='Traffic'||!(b.reportUntil?.[unit.id]>s.time))return
  const station=b.reports166?.find(r=>r.id===unit.id)?.station
  return station==='Track'?'Sable':station
}
// Only a current report made by Sable can be sent. Selection alone is
// neither a sighting nor a submission. Never echo Fleet's opening report.
export function localSighting(s,id){
  const b=s.battle
  if(id==='C05'&&b?.selected===id)return localKeldaReport(s)
}
export function localKeldaReport(s){
  const b=s.battle,id='C05'
  if(!b?.career?.war||s.result||
    !b.seen164[id]||!(b.reportUntil?.[id]>s.time))return
  const card=b.reports166.find(r=>r.id===id)
  if(card&&card.station!=='Fleet'&&s.contacts.some(v=>v.id===id&&v.loss!==2))return card
}
export function updateContact(s,id){
  const b=s.battle
  if(!b||b.observation||id!==b.selected)return false
  const unit=s.contacts.find(v=>v.id===id)
  if(!canUpdate(s,unit)||b.reportUntil[id]-s.time<=updateSeconds)return false
  b.observation={station:'Track',id,until:s.time+updateSeconds}
  return true
}
export function reportCovers(s,v,seconds){
  const b=s.battle
  const left=b.reportUntil?.[v.id]-s.time
  return left>seconds||b.observation?.id===v.id&&b.observation.until-s.time<left
}

export function stocked(b,kind){
  if(holdingFire(b))return false
  if(kind==='vls')return !b.vlsSpent
  return b.ammo>0&&(kind==='single'||kind==='heavy'&&!b.career.heavySpent)
}

export function chooseRound(s,kind){
  const b=s.battle
  if(!b?.career?.war||s.result||b.prepared||b.pending||!stocked(b,kind))return false
  b.choice=kind
  return true
}
