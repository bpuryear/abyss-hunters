import {combatReport} from './watch-stamps.js'

export const roundNames={single:'Single',heavy:'Heavy',vls:'VLS'}

// Short names identify buttons. Keep Watch searchable by the full weapon
// name from preparation through release or launch.
export const weaponName=kind=>kind==='vls'?'VLS':roundNames[kind]+' torpedo'

// Snapshot the accepted order before a same-tick survey can replace its
// report. Inspection and the event that caused withdrawal can differ.
export function endPreparation(s,reason){
  const b=s.battle,{id,kind,readyAt}=b.prepared
  const subject=s.contacts.find(v=>v.id===id).name+' · '+weaponName(kind)
  const expired=reason==='expired'
  delete b.prepared
  const notice=b.orderNotice={time:s.time,subject,expired}
  if(reason==='withdraw'){
    const phase=s.time<readyAt?'preparation':'loaded order'
    notice.withdrawal=subject+' · Break off cancelled '+phase+'. Round retained.'
    combatReport(s,notice.withdrawal)
    return
  }
  const line=subject+(expired?' cancelled · report expired':' stood down by captain')+'. Round retained.'
  if(!expired)b.report=line
  combatReport(s,line,undefined,expired)
}
