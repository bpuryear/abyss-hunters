import {canViewFlight} from './flight-pass.js'
import {incomingCall} from './incoming-watch.js'
import {flightCall} from './flight-watch.js'
import {escortCall} from './escort-response.js'
import {patchOffer,patchSeconds,patchSpeed} from './patch.js'
import {clock} from './operations.js'
import {forecast} from './sim.js'

function entryEstimate(s,projection,offer){
  if(offer?.unsafe)return 'Patch blocked · flood risk'
  const exit=s.goal.name.replace(/ exit$/,'')
  if(Math.hypot(s.x-s.goal.x,s.y-s.goal.y)<=s.goal.radius)return 'Inside '+s.goal.name+' circle'
  // Forecast times are offsets. Display both choices on the encounter clock.
  const eta=f=>f.arrival==null?null:clock(s.time+f.arrival)
  const current=eta(projection)
  const arrival='Estimated arrival at '+exit
  if(!offer)return current?arrival+' '+current:'No estimated arrival at '+exit
  const patched=eta(forecast(s,true))
  if(!current&&!patched)return 'Neither option has an estimated arrival at '+exit
  if(current===patched)return arrival+' '+current+' either way'
  return arrival+' · Skip '+(current??'unknown')+' / Patch '+(patched??'unknown')
}

export function updateCrew(s,projection,$,act,expiry){
  const p=s.battle.patch,offer=patchOffer(s)
  const flight=flightCall(s)
  const incoming=incomingCall(s)
  const call=incoming?.[2]?incoming:escortCall(s)??incoming??flight
  const evade=act('evade')
  const view=act('viewIncoming')
  const observe=act('viewFlight')
  observe.hidden=view.hidden=evade.hidden=true
  const leave=act('breakOff')
  const receipt=$('crewReceipt')
  receipt.hidden=true
  // An open repair decision has priority. Its timeout is just a receipt
  // and must never displace a live threat or its response.
  if(call&&!offer&&(!p?.remaining||call[2]||flight)){
    $('crewCall').hidden=false
    act('patch').hidden=act('declinePatch').hidden=true
    $('crewTask').textContent=call[0]
    $('crewCost').textContent=call[1]
    $('crewETA').textContent=flight&&s.time-p?.finished<6?p.result:p?.remaining?'Patch ongoing · '+p.remaining+'s':call[2]&&projection?.arrival!=null?entryEstimate(s,projection):''
    if(expiry){
      receipt.hidden=false
      receipt.textContent=expiry
    }
    observe.hidden=call!==flight||!canViewFlight(s)
    view.hidden=call!==incoming||s.battle.incoming.phase!=='confirmed'
    evade.hidden=call!==incoming||!call[2]
    leave.hidden=call===incoming||!call[2]
    return
  }
  leave.hidden=true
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
  const cause=offer&&s.battle.incoming?.phase==='hit'&&s.battle.incoming.at===s.battle.lastOwn?'Torpedo hit ':''
  $('crewTask').textContent=cause+'Sable · '+name+(offer?' · Decide in '+Math.min(offer.left,Math.max(0,s.deadline-s.time))+'s':p.remaining?' patch · '+p.remaining+'s':' · Main crew clear')
  const cost=patchSpeed+' kn limit · pumps off'
  const benefit=s.deadline-s.time<patchSeconds?'past deadline':offer?.benefit
  $('crewCost').textContent=offer?'Patch takes '+patchSeconds+'s · '+cost+' · '+benefit+'. Skip or timeout keeps the kit.':
    p.remaining?cost+' · ordered '+s.targetSpeed+' kn':p.result
  $('crewETA').textContent=entryEstimate(s,projection,offer)
  return offer
}
