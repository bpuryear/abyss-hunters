import {status} from './breakwater.js'
import {confirmedSunk} from './report-events.js'
import {targets} from './war-patrol.js'
import {clock} from './operations.js'

const confirmed='Confirmed sunk'

// Callers supply a visible contact. Never infer confirmation from a missing
// track, or use the current world to reconstruct an older observation.
export function contactStatus(s,v){
  if(!s.battle.career?.war||v.loss!==2)return status(v)
  return confirmedSunk(s,v.id)?confirmed:'Unconfirmed'
}

// Old journals use Lost. Only translate the original impact at its own
// timestamp, preserving any counterstrike or withdrawal text on that line.
export function impactLine(career,line,time){
  if(!career?.war||!line||!(time>0))return line
  const hit=career.engagements.find(e=>e.sunkAt===time&&line.startsWith(targets[e.id]?.name+' · Lost.'))
  return hit?line.replace(' · Lost.',' · '+confirmed+'.'):line
}

export function recordedOutcome(s,id,at,since=0){
  const career=s.battle.career
  if(!career?.war||!Object.hasOwn(targets,id)||at>s.time)return ''
  const hit=career.engagements.find(e=>e.id===id&&e.sunkAt>0&&e.sunkAt>=since&&e.sunkAt<=at)
  if(hit)return confirmed+' · '+clock(hit.sunkAt)
  const prefix=targets[id].name+' · Damaged.'
  const index=s.log.findIndex((line,i)=>s.logTimes[i]>=since&&s.logTimes[i]<=at&&line.startsWith(prefix))
  const time=index>=0?s.logTimes[index]:s.battle.combatReports?.findLast(e=>e.time>=since&&e.time<=at&&e.line.startsWith(prefix))?.time
  return time==null?'':'Damaged · '+clock(time)
}

// A past report can identify a hit without granting a live track.
// Only the exact shot time can supply this receipt.
export function shotReceipt(s,shot){
  if(!shot?.hit)return ''
  const result=recordedOutcome(s,shot.targetId,shot.end,shot.end)
  return result?targets[shot.targetId].name+' · '+result:''
}

// A scar may predate this shot. Until impact, only cite a report already
// available at launch. After impact require this shot's own dated result.
export function chaseCaption(s){
  const b=s.battle,shot=b.weapon
  if(!shot||!b.career?.war||b.seen164?.[shot.targetId]!==true||s.time<shot.start)return ''
  const result=shot.hit?recordedOutcome(s,shot.targetId,shot.end,shot.end):
    recordedOutcome(s,shot.targetId,shot.start)
  return 'Target · '+shot.targetName+(result?'\n'+result.replace(' · ',' at '):'')
}
