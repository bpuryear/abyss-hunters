import {patchOffer,patchSeconds,patchSpeed} from './patch.js'
import {clock} from './operations.js'
import {forecast} from './sim.js'

function entryEstimate(s,projection,offer){
  if(offer?.unsafe)return 'Patch blocked · flood risk'
  if(Math.hypot(s.x-s.goal.x,s.y-s.goal.y)<=s.goal.radius)return 'Inside circle'
  // Forecast times are offsets. Display both choices on the encounter clock.
  const eta=f=>f.arrival==null?'—':clock(s.time+f.arrival)
  const current=eta(projection)
  if(!offer)return current==='—'?'No entry forecast':'Entry '+current
  const patched=eta(forecast(s,true))
  if(current==='—'&&patched==='—')return 'No entry forecast either way'
  if(current===patched)return 'Entry '+current+' either way'
  return 'Entry · Skip '+current+' / Patch '+patched
}

export function updateCrew(s,projection,$,act,expiry){
  const p=s.battle.patch,offer=patchOffer(s)
  const show=offer||p?.remaining||s.time-p?.finished<6||expiry
  $('crewCall').hidden=!show
  if(!show)return
  if(expiry&&!offer&&!p){
    act('patch').hidden=act('declinePatch').hidden=true
    $('crewTask').textContent=expiry
    $('crewCost').textContent=$('crewETA').textContent=''
    return
  }
  const key=offer?.key??p.key
  const name=key[0].toUpperCase()+key.slice(1)
  act('patch').hidden=act('declinePatch').hidden=!offer
  act('patch').disabled=!!offer?.unsafe
  $('crewTask').textContent=name+(offer?' · Decide in '+Math.min(offer.left,Math.max(0,s.deadline-s.time))+'s':p.remaining?' patch · '+p.remaining+'s':' · Main crew clear')
  const cost=patchSpeed+' kn limit · pumps off'
  const benefit=s.deadline-s.time<patchSeconds?'past deadline':offer?.benefit
  $('crewCost').textContent=offer?'Patch takes '+patchSeconds+'s · '+cost+' · '+benefit:
    p.remaining?cost+' · ordered '+s.targetSpeed+' kn':p.result
  $('crewETA').textContent=entryEstimate(s,projection,offer)
  return offer
}
