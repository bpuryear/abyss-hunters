import {patchWater} from './damage-sheet.js'
import {crewAssignment,waterReadout} from './integrity.js'
import {canViewFlight} from './flight-pass.js'
import {incomingCall} from './incoming-watch.js'
import {flightCall} from './flight-watch.js'
import {escortCall} from './escort-response.js'
import {patchBlocked,patchCause,patchOffer,patchSeconds,patchSpeed} from './patch.js'
import {clock} from './operations.js'
import {forecast} from './sim.js'

const entryHelp='Projected circle entry on the encounter clock. Excludes future incidents and closures.'

function entryEstimate(s,projection,offer){
  if(offer?.unsafe)return patchBlocked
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

export function updateCrew(s,projection,$,act,notice,clockPaused=false){
  const p=s.battle.patch,offer=patchOffer(s)
  const water=patchWater(s,offer)
  $('crewWater').hidden=!water
  if(water){
    const goal=$('patchSpeedGoal')
    goal.hidden=!water.speed
    if(water.speed)goal.textContent='Speed goal · Patch '+water.speed.patch+' kn / Skip '+water.speed.skip+' kn'
    $('waterPatch').textContent='Patch · '+water.patch
    $('waterSkip').textContent='Skip · '+water.skip
  }
  const flight=flightCall(s)
  const incoming=incomingCall(s)
  let call=incoming?.[2]?incoming:escortCall(s)??incoming??flight
  let secondary
  // After a miss, the launch hold can outlast the entire flight.
  // Keep both reports visible and give a live decision first place.
  if(incoming&&flight&&call===incoming&&s.battle.incoming.phase==='miss'){
    secondary=flight
    if(flight[2]){
      call=flight
      secondary=incoming
    }
  }
  const evade=act('evade')
  const view=act('viewIncoming')
  const observe=act('viewFlight')
  const leave=act('breakOff')
  const compare=act('huntExits')
  const receipt=$('crewReceipt')
  receipt.hidden=true
  // Keep the recovery note below the controls. Check the boat now, since
  // a later hit can reopen a leak while the patch result is still visible.
  const b=s.battle
  if(b.career?.war&&s.time-p?.finished<6&&b.lastOwn<=p.finished&&!s.repairing&&!b.pumping){
    const water=waterReadout(b.own)
    if(!water.leak&&water.trend==='Falling'){
      receipt.hidden=false
      receipt.textContent='Pumps off · Draining automatically'
    }
  }
  // An open repair decision has priority. Its outcome is just a receipt
  // and must never displace a live threat or its response.
  if(call&&!offer&&(!p?.remaining||call[2]||flight)){
    $('crewCall').hidden=false
    act('patch').hidden=act('declinePatch').hidden=true
    $('crewTask').textContent=call[0]
    $('crewCost').textContent=call[1]
    const detail=$('crewETA')
    // A passive overflight is secondary to Sable's repair. Fleet's hunt
    // decision and an accepted withdrawal still take precedence.
    if(p?.remaining&&call===flight&&!call[2]&&!s.battle.flight.withdrawn){
      $('crewTask').textContent='Sable · '+crewAssignment(s)+(clockPaused?' · Paused':'')
      $('crewCost').textContent='Auto '+patchSpeed+' kn cap · pumps off · '+s.targetSpeed+' kn order kept'
      detail.textContent=call[0]+' · '+call[1]
      detail.title=''
    }else if(p?.remaining){
      detail.textContent='Sable · '+crewAssignment(s)
      detail.title='Time left on Sable’s emergency patch.'
    }else if(flight&&s.time-p?.finished<6){
      detail.textContent=p.result
      detail.title='Result of Sable’s emergency patch.'
    }else{
      detail.textContent=call[2]&&projection?.arrival!=null?entryEstimate(s,projection):''
      detail.title=detail.textContent?entryHelp:''
    }
    if(notice||secondary){
      receipt.hidden=false
      receipt.textContent=[secondary&&secondary.slice(0,2).join(' · '),notice].filter(Boolean).join(' · ')
    }
    observe.hidden=(call!==flight&&secondary!==flight)||!canViewFlight(s)
    view.hidden=call!==incoming||s.battle.incoming.phase!=='confirmed'
    evade.hidden=call!==incoming||!call[2]
    leave.hidden=call===incoming||!call[2]
    // A return lane is still a choice after the captain has ordered hold fire.
    compare.hidden=call!==flight||b.flight.phase!=='hunt'
    return
  }
  observe.hidden=view.hidden=evade.hidden=true
  leave.hidden=compare.hidden=true
  const show=offer||p?.remaining||s.time-p?.finished<6||notice
  $('crewCall').hidden=!show
  if(!show)return
  if(notice&&!offer&&!p){
    act('patch').hidden=act('declinePatch').hidden=true
    $('crewTask').textContent=notice
    $('crewCost').textContent=$('crewETA').textContent=$('crewETA').title=''
    return
  }
  const key=offer?.key??p.key
  const name=key[0].toUpperCase()+key.slice(1)
  act('patch').hidden=act('declinePatch').hidden=!offer
  act('patch').disabled=!!offer?.unsafe
  const cause=offer?patchCause(s.battle):'Sable'
  const windowLabel=offer?.unsafe?'Window closes in ':'Decide in '
  const status=offer?' · '+windowLabel+Math.min(offer.left,Math.max(0,s.deadline-s.time))+'s':
    p.remaining?' patch · '+p.remaining+'s':' · Main crew clear'
  $('crewTask').textContent=cause+' · '+name+status+(offer&&clockPaused?' · Timer paused':'')
  const cost=patchSpeed+' kn limit · pumps off'
  const benefit=s.deadline-s.time<patchSeconds?'past deadline':offer?.benefit
  $('crewCost').textContent=offer?.unsafe?'Patch needs '+patchSeconds+'s with pumps off. Skip or timeout keeps the kit.':
    offer?'Patch takes '+patchSeconds+'s · '+cost+' · '+benefit+'. Skip or timeout keeps the kit.':
    p.remaining?cost+' · ordered '+s.targetSpeed+' kn':p.result
  $('crewETA').textContent=entryEstimate(s,projection,offer)
  $('crewETA').title=offer?.unsafe?'':entryHelp
  // Keep the breach decision first. A public overflight stays observable
  // without revealing the next dispatch or offering a second decision.
  if(offer&&flight){
    receipt.hidden=false
    receipt.textContent=flight[0]+' · '+(flight[2]?'Resolve the patch decision first.':flight[1])
    observe.hidden=!canViewFlight(s)
    if(!observe.hidden)receipt.textContent+=clockPaused?' · View stays paused':' · Pause first to inspect'
  }
  return offer
}
