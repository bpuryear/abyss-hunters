import {targets} from './war-patrol.js'
import {available,prepSeconds} from './breakwater.js'
import {clock} from './operations.js'

// Orders persist in the journal. Moving the camera or inspecting a different
// report cannot redirect an order already given to the crew.
export function updateLaunch(s,$,act,paused){
  const b=s.battle,panel=$('tubePanel')
  panel.hidden=!b?.career?.war
  if(panel.hidden)return
  const v=s.contacts.find(v=>v.id===b.selected)
  const prep=b.prepared,flight=b.committed
  const target=targets[flight??prep?.id??v?.id]
  const ready=prep&&prep.readyAt<=s.time
  const same=prep&&prep.id===v?.id
  const fire=act('fire'),single=act('prepareSingle'),heavy=act('prepareHeavy')
  const vls=act('prepareVls'),torpedoes=available(s,v),vertical=available(s,v,'vls')
  const eligible=torpedoes||vertical
  panel.hidden=!flight&&!prep&&!v
  fire.hidden=!prep&&!flight
  fire.disabled=!ready||!same||!available(s,v,prep.kind)
  fire.classList.remove('observationOnly')
  if(flight)fire.textContent=target.name+' · '+clock(b.pending-s.time)
  else if(prep)fire.textContent=!same?'Select '+target.name:ready?'Launch · '+target.name:'Preparing · '+(prep.readyAt-s.time)+' s'
  if(panel.hidden)return
  const status=$('tubeStatus'),note=$('tubeNote')
  const label=target?.name??v.name
  const title=label+' · Sable has '+b.ammo+' torpedoes'
  if(status.textContent!==title)status.textContent=title
  single.hidden=heavy.hidden=!!prep||!!flight||!eligible
  single.disabled=!torpedoes
  heavy.disabled=!available(s,v,'heavy')
  vls.hidden=!!prep||!!flight||!v
  vls.disabled=!vertical
  vls.textContent=vertical?'VLS · 8 s · 1 left':b.vlsSpent?'VLS spent':v?.kind==='sub'?'VLS · Surface only':'VLS · Hold fire'
  heavy.textContent=b.career.heavySpent?'Heavy spent':'Heavy · 24 s'
  act('standDown').hidden=!prep
  const meter=$('tubeMeter')
  meter.hidden=!prep&&!flight
  if(!meter.hidden){
    meter.max=flight?b.pending-b.departure:prepSeconds[prep.kind]
    meter.value=meter.max-Math.max(0,(flight?b.pending:prep.readyAt)-s.time)
  }
  const detail=flight?(b.committedKind==='vls'?'VLS in flight':'Torpedo running')+' · Await report':
    prep?(prep.kind==='vls'?'VLS':prep.kind==='heavy'?'Heavy':'Single')+' · '+(!same?'Reselect contact or stand down':ready?'Ready to launch':paused?'Resume to prepare':'Crew preparing'):
    v.role==='Traffic'?'Protected traffic · Hold fire':v.loss===2?'Confirmed sunk':
    !target||!eligible?b.ammo?'Outside orders · Hold fire':'No torpedoes left':
    v.loss?'Damaged · One more hit will sink her':b.career.heavySpent?'Two single hits to sink':'Two hits to sink · Heavy delivers both once per operation'
  if(note.textContent!==detail)note.textContent=detail
}
