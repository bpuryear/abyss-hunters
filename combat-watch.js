import {combatReport} from './watch-stamps.js'
import {order} from './sim.js'
import {patchOffer} from './patch.js'
import {condition,repairPlan} from './integrity.js'

import {clock} from './operations.js'

// Single battle. One explicit, one-shot assignment for the next casualty.
// It cannot interrupt work, spend a second kit or retry on a later tick.
export function canAssignWatch(s,job){
  const b=s.battle
  if(!s.single||s.result||!['hold','pump','patch'].includes(job))return false
  if(job!=='hold'&&(b.patch?.remaining||s.repairing))return false
  if(job==='patch'&&(b.patch||!s.repairs))return false
  return true
}
export function assignWatch(s,job){
  if(!canAssignWatch(s,job))return false
  const b=s.battle
  b.watchJob=job
  delete b.watchNote
  return true
}
export function respond(s){
  const b=s.battle
  if(!s.single||s.result||!b.watchJob||b.watchJob==='hold')return
  const job=b.watchJob
  const busy=s.repairing||b.patch?.remaining
  if(!busy&&b.lastOwn!==s.time)return
  b.watchJob='hold'
  let note,cue='crewCancel'
  if(busy)note='Crew reassigned · standing order cancelled'
  else if(job==='pump'){
    if(b.pumping)cue=undefined
    else if(order(s,'pump'))cue='crewStart'
    note=b.pumping?'Pumps on · crew assigned':'Pumps unavailable'
  }else{
    const offer=patchOffer(s)
    if(order(s,'patch')){
      cue='crewStart'
      note='Patch underway · 1 kit spent'
    }else note=offer?.unsafe?'Patch unsafe · review flooding':'Patch unavailable'
  }
  b.watchNote=note
  combatReport(s,note)
  return cue
}
export function crewReadout(s){
  const b=s.battle
  if(s.repairing)return (repairPlan(b.own,b.priority)?.name??'Hull')+' repair · '+s.repairing+'s'
  if(b.patch?.remaining)return 'Patch · '+b.patch.key+' · '+b.patch.remaining+'s'
  if(b.pumping)return 'Pumps running'
  return condition(b.own).flooding?'Ready · leak open':'Crew ready'
}

// A visual edit list. All shots use already disclosed events and existing
// orbit presets. No changes to encounters, contacts, or the player's orders.
export function shotAt(s){
  const b=s.battle
  const id=b.committed??b.lastEvent
  const unit=s.contacts.find(c=>c.id===id)
  const stamp=b.pending||(b.wake?.missed?null:unit?.hit)
  const impact=b.strain?b.impactAt:b.lastOwn
  if(impact>=0&&s.time>=impact&&s.time-impact<5)return {id:null,angle:'beam',title:'Sable hit',stamp:impact}
  if(!unit||stamp==null||stamp<0)return
  const left=stamp-s.time
  if(left>12)return {id:null,angle:'quarter',title:'Departure',stamp}
  if(left>7)return {id:null,angle:'beam',title:'Sable',stamp}
  if(left>0)return {id,angle:'quarter',title:'Contact',stamp}
  if(left>=-4)return {id,angle:'quarter',title:'Impact',stamp}
  if(left>=-9)return {id,angle:'beam',title:'Aftermath',stamp}
  if(left>=-12)return {id:null,angle:'low',title:'Return',stamp}
}
export function renderWatch(s,$,act,auto,focusId,reduced=false){
  const b=s.battle,job=b.watchJob??'hold',busy=!!s.repairing||!!b.patch?.remaining
  $('watchCrew').textContent=crewReadout(s)
  $('kits').textContent=s.repairs+' kit'+(s.repairs===1?'':'s')
  for(const key of ['hold','pump','patch']){
    const button=act('stand'+key)
    button.setAttribute('aria-pressed',job===key)
    button.disabled=!canAssignWatch(s,key)
  }
  $('watchPlan').textContent=job==='pump'?'Next breach · pump at 4 kn max':job==='patch'?'Next breach · 1 kit, 30s at 4 kn max':
    busy?'Crew occupied · no order queued':b.pumping?'Pumps on · no order queued':'Manual response to next breach'
  const shot=shotAt(s)
  $('shotTitle').textContent=shot?.title??'Standing by'
  $('shotEvent').textContent='View · '+(s.battle.convoy?.members.find(v=>v.id===focusId)?.name??s.contacts.find(c=>c.id===focusId)?.name??'Sable')
  $('shotTime').textContent=clock(s.time)
  const toggle=act('director')
  toggle.disabled=reduced
  toggle.setAttribute('aria-pressed',auto&&!reduced)
  toggle.textContent=reduced?'Cinematic · Reduced motion':auto?'Cinematic · On':'Cinematic · Off'
  toggle.title=reduced?'Reduce camera motion is on. Manual camera controls are available.':'Follow events automatically'
}

export function shotElapsed(s,shot,fraction){
  if(!shot)return 0
  const offset={Sable:-12,Contact:-7,Aftermath:5,Return:10}
  const start=shot.title==='Departure'?s.battle.departure:shot.stamp+(offset[shot.title]??0)
  return Math.max(0,s.time+fraction-start)
}

// The same one-shot main-crew order is available on both stations.
export function damageWatch(s){
  const b=s.battle
  if(!s.single||b.duty)return ''
  const current=b.watchJob??'hold'
  const note=current==='patch'?'Patch queued once · 1 kit · 30 s at 4 kn max':
    current==='pump'?'Pumps queued once · 4 kn max until pumps stop':
    b.patch?.remaining?'Patching now · '+b.patch.remaining+' s left · Next breach manual':
    s.repairing?'Crew repairing · No order queued':
    b.patch?'Patch used · No order queued':
    !s.repairs?'No kits left · Pumps available':
    b.pumping?'Pumps running · No order queued':
    'Manual · No order queued'
  const pending=!!patchOffer(s)
  const buttons=[['hold','Manual'],['pump','Pumps'],['patch','Patch']].map(([key,label])=>
    '<button data-next-breach="'+key+'" aria-pressed="'+(current===key)+'"'+(canAssignWatch(s,key)?'':' disabled')+'>'+label+'</button>').join('')
  return '<div class="breachOrder" role="group" aria-label="Main crew response to next breach"><strong>Next breach</strong>'+buttons+'<span aria-live="polite">'+(pending&&current!=='hold'?'Future only · ':'')+note+'</span></div>'
}
