import {vesselFor} from './regions.js'
import {patrolWork,trackedTarget} from './patrol-task.js'
import {patchCause,patchOffer,patchBlocked,patchTerms} from './patch.js'
import {crewAssignment} from './integrity.js'
import {crewCalls} from './crew-call.js'
import {evadeSeconds,launchHold} from './incoming-watch.js'
import {holdingFire} from './escort-response.js'
import {contactStatus,recordedOutcome} from './contact-status.js'
import {confirmedSunk} from './report-events.js'
import {weaponTrack} from './weapon-track.js'
import {secondaryTarget,remainingPatrolTargets,battleObjective,weaponBrief} from './captain-watch.js'
import {targets,warOrders,vlsRule,vlsLimit,vlsStock,vlsReloadHours} from './war-patrol.js'
import {available,prepSeconds,weaponName} from './breakwater.js'
import {clock} from './operations.js'
import {roundNames as names} from './round-order.js'
import {localSighting,localKeldaReport,reportSource,canUpdate,reportCovers,stocked,updateSeconds} from './contact-watch.js'

const launchCost={
  single:'Launch uses 1 torpedo',
  heavy:'Launch uses 1 torpedo + the Heavy upgrade',
  vls:'Launch uses 1 VLS round'
}
function hitResult(s,v,kind){
  if(!available(s,v,kind)||!(s.battle.reportUntil?.[v.id]>s.time))return ''
  if(v.loss!==0&&v.loss!==1)return ''
  return v.loss||kind==='heavy'?'Sink':'Damage'
}
function hitEffect(s,v,kind){
  const result=hitResult(s,v,kind)
  if(!result)return ''
  return result==='Sink'?' · A hit would sink '+v.name:' · A hit would leave '+v.name+' damaged and afloat'
}
// Compare only stores Sable can use against the inspected track. A
// second light hit may need to come from the other magazine.
function roundAdvice(s,v,paused){
  const {ammo}=s.battle
  const vertical=available(s,v,'vls')
  const heavy=available(s,v,'heavy')
  let effect
  if(v.loss)effect='Damaged · One more hit sinks '+v.name+'.'
  else if(!ammo)effect='One VLS hit leaves '+v.name+' afloat.'
  else if(ammo===1)effect=vertical?'One Single hit plus one VLS hit sinks '+v.name+'.':
    'Your last Single leaves '+v.name+' afloat.'
  else effect='Two hits with Single sink '+v.name+'.'+(vertical?' VLS can replace one.':'')
  const cost=heavy?' Heavy spends your only upgrade.':''
  return effect+cost+(paused?' Prep waits for resume.':'')+' Launch manually.'
}
const inventoryEffect={single:' · One hit',heavy:' · Two hits',vls:' · One surface hit'}
function roundCost(kind,b,effect=''){
  const cost=launchCost[kind]+(effect||inventoryEffect[kind])
  if(kind==='heavy')return cost+' · Once across both patrols'
  if(kind!=='vls')return cost
  if(b.career.second)return cost+' · Final patrol · No reload'
  if(b.career.legacyStores||!Object.hasOwn(b,'incoming'))return cost+' · Once per patrol'
  return cost+' · Port reload · '+vlsReloadHours+' h'
}
const text=(el,value)=>{if(el.textContent!==value)el.textContent=value}

function sightingLabel(receipt){
  if(!receipt)return 'Send Kelda sighting to Fleet'
  const delay=receipt.time===receipt.observed?'':' · Accepted at '+clock(receipt.time)
  return 'Fleet accepted Kelda sighting from '+clock(receipt.observed)+delay
}

function sightingStatus(s){
  const b=s.battle,receipt=b.career.sighting
  if(receipt)return sightingLabel(receipt)+'.'
  if(!localKeldaReport(s))return ''
  return b.selected==='C05'?'Sable’s report is unsent. In Contacts, choose '+sightingLabel()+'.':
    'Sable’s Kelda sighting is unsent. Select Kelda in Contacts to send it to Fleet.'
}

// Updating a public track and preparing a round use different crew.
function updateWindow(s,v){
  const left=s.battle.reportUntil?.[v.id]-s.time
  if(s.battle.observation||left<=updateSeconds||left>2*updateSeconds||!canUpdate(s,v))return ''
  return 'Use Contacts to update '+v.name+(left===updateSeconds+1?' now':'')+' ('+updateSeconds+' s) to keep tracking. Preparation can run alongside it.'
}

// The opening Fleet report is usable without a survey. It cannot be sent
// back as Sable's observation, even after the captain selects Kelda.
function idleOrders(s,released,scoping,scopeKey){
  const b=s.battle
  const lines=[]
  const current=id=>b.seen164?.[id]===true&&b.reportUntil?.[id]>s.time
  const selected=s.contacts.find(v=>v.id===b.selected)
  const card=b.reports166?.find(r=>r.id==='C05')
  const kelda=current('C05')&&s.contacts.find(v=>v.id==='C05'&&v.loss!==2)
  const fleet=kelda&&card?.station==='Fleet'
  const usable=v=>v&&(available(s,v)||available(s,v,'vls'))
  const live=ship=>ship&&targets[ship.id]&&current(ship.id)&&usable(ship)
  const objective=warOrders[b.career.mission]?.id
  const priority=s.contacts.find(ship=>ship.id===objective)
  const candidates=[priority,kelda,s.contacts.find(ship=>ship.id==='C04')].filter(live)
  const roundsFor=ship=>Object.keys(names).filter(kind=>available(s,ship,kind)&&reportCovers(s,ship,prepSeconds[kind]))
  // Keep the captain's selection. Otherwise prefer a report long enough
  // to prepare a stocked round, with the assignment first among ties.
  const v=live(selected)?selected:candidates.find(ship=>roundsFor(ship).length)??candidates[0]
  if(selected&&selected!==v&&current(selected.id)){
    const source=reportSource(s,selected)
    if(source)lines.push('Selected · '+selected.name+' · '+source)
  }
  if(usable(v)){
    const left=b.reportUntil[v.id]-s.time
    const fits=roundsFor(v)
    const lens=scoping&&fits.includes('vls')
    const rounds=fits.filter(kind=>!lens||kind!=='vls').map(kind=>names[kind])
    let next='Track too short. Request a new report after expiry in Contacts.'
    if(fits.length&&v!==selected)next='Select '+v.name+' in Contacts to prepare a round in Weapons. Resume time once preparation starts.'
    else if(fits.length){
      const list=new Intl.ListFormat('en-GB',{type:'disjunction'}).format(rounds)
      const prepare=list?'Prepare a round in Sable’s Weapons. Available now · '+list+'. ':''
      const leave=lens?'Leave lens ['+scopeKey+'] to prepare VLS in Weapons. ':''
      next=prepare+leave+(updateWindow(s,v)||'Resume time once preparation starts.')
    }
    lines.push((fleet&&v===kelda?'Fleet · ':'')+v.name+' · Track · '+left+' s left · '+next)
  }else if(!released)lines.push(...weaponBrief(s))
  const report=sightingStatus(s)
  if(report)lines.push(report)
  else if(fleet&&v===kelda){
    const update=b.observation?.id==='C05'?'Sable is updating the track.':
      !b.observation&&b.reportUntil.C05-s.time>updateSeconds?'Update the track in Contacts to send Sable’s own sighting.':''
    lines.push('Fleet’s report cannot be sent back.'+(update?' '+update:''))
  }
  return lines
}

function releasedOrder(s){
  const {orderNotice:notice,prepared,committed}=s.battle
  if(!notice||prepared||committed||s.time-notice.time>=8)return ''
  if(notice.withdrawal)return notice.withdrawal
  return notice.subject+(notice.expired?' · Previous track expired · Order cancelled':' stood down by captain')+' · Round retained'
}

// The assigned crew follows the original report even during inspection.
// Keep ticking seconds outside the live status announcement.
function orderTrack(s,prep,target,hold,canLaunch){
  const b=s.battle,job=b.observation
  if(!prep){
    if(b.committed)return ''
    const released=releasedOrder(s)
    if(released)return 'Previous target · '+released
    return target&&job?.id===b.selected?'Updating '+target.name+' · '+(job.until-s.time)+' s':''
  }
  const left=b.reportUntil?.[prep.id]-s.time
  if(!(left>0))return ''
  if(job?.id===prep.id)return 'Updating '+target.name+' · '+(job.until-s.time)+' s'
  const risk=b.incoming?.phase==='confirmed'&&!b.incoming.evaded&&!patchOffer(s)
  if(left>Math.max(risk?evadeSeconds:hold,2*updateSeconds)){
    const card=b.reports166?.find(r=>r.id===prep.id)
    return card?.station==='Track'&&s.time-card.time<8?target.name+' track updated':''
  }
  const select=canLaunch?'To wait longer, choose':b.selected===prep.id?'Choose':'Select '+target.name+', then choose'
  const action=left<=updateSeconds?'Too late to update':
    job?'Watch busy · '+(job.until-s.time)+' s':
    select+' Update in Contacts'+(left===updateSeconds+1?' now':'')+' · Takes '+updateSeconds+' s'
  return action+' · Order cancels at expiry'
}

// Continue and Weapons must agree even while inspecting a different report.
function launchState(s,v,scoping){
  const prep=s.battle.prepared,hold=launchHold(s)
  const ready=prep&&prep.readyAt<=s.time
  const same=prep&&prep.id===v?.id
  const restricted=scoping&&prep?.kind==='vls'
  return {hold,ready,same,restricted,canLaunch:!!(ready&&same&&!hold&&!restricted&&available(s,v,prep.kind))}
}

export function preparedSummary(s,horizon=0,scoping=false){
  const b=s.battle,prep=b.prepared
  if(!prep||!b.seen164?.[prep.id])return ''
  const {hold,ready,same,canLaunch,restricted}=launchState(s,s.contacts.find(v=>v.id===b.selected),scoping)
  const target=targets[prep.id].name
  const round=weaponName(prep.kind)
  const state=!ready?'Preparing · '+(prep.readyAt-s.time)+' s left':
    restricted&&!hold?'Loaded · Review only':canLaunch?'Ready to launch':!same&&!hold?'Loaded · Reselect to launch':'Loaded · Launch suspended'
  const left=b.reportUntil?.[prep.id]-s.time
  const expiry=left>0&&left<=Math.max(hold,horizon,2*updateSeconds)?' · Track expires in '+left+' s':''
  return round+' · Target '+target+' · '+state+expiry
}

// The impact camera can still show a previous hit while a new round is ready.
// Read the report at that hit, never the current selection or a later loss.
function lastImpact(s){
  const shot=s.battle.weapon
  if(!shot?.hit||shot.end>s.time)return ''
  const track=weaponTrack(s)
  if(!track?.impact)return ''
  const outcome=recordedOutcome(s,shot.targetId,shot.end)
  if(!outcome)return ''
  const weapon=shot.type==='vls'?'VLS':'Torpedo'
  const damage=outcome.startsWith('Damaged')?' · One more hit needed':''
  const camera=track.visible?'. After closing orders, W toggles the live impact camera.':''
  return weapon+' · '+targets[shot.targetId].name+' · '+outcome+damage+camera
}

// The patrol can still be incomplete after a confirmed secondary sinking.
// Keep the order separate from any selected contact and from the port award.
export function withdrawalReport(s,shownImpact=null){
  const b=s.battle
  if(!holdingFire(b)||b.pending)return []
  const order=warOrders[b.career.mission]
  const lines=[]
  const cancelled=b.orderNotice?.withdrawal&&releasedOrder(s)
  if(cancelled)lines.push(cancelled)
  for(const id of Object.keys(targets)){
    const outcome=recordedOutcome(s,id,s.time)
    if(!outcome)continue
    const result=id===shownImpact?'':targets[id].name+' · '+outcome
    const credit=!confirmedSunk(s,id)?'No tonnage for damage':
      'Sable · '+targets[id].tonnes.toLocaleString('en-GB')+' t confirmed'+
      (order.id&&id!==order.id?' · Secondary target only':'')
    if(result||credit)lines.push([result,credit].filter(Boolean).join(' · '))
  }
  if(order.id)lines.push(confirmedSunk(s,order.id)?
    'Return to complete '+order.title+'.':order.title+' incomplete.')
  return lines
}

// Only the assigned ship's public report can settle the cost of leaving.
export function briefingObjective(s,action){
  const objective=battleObjective(s)
  const b=s.battle
  if(action!=='breakOff'||b.pending)return objective
  const id=warOrders[b.career.mission].id
  return id&&recordedOutcome(s,id,s.time).startsWith('Damaged')?
    objective+' · Break off leaves order incomplete · No tonnage for damage':objective
}

// Use the crew's published warning and the order's own report, even when
// the captain has another contact selected. Evade never fires a loaded tube.
export function battleAdvice(s,scoping=false,scopeKey='F'){
  const b=s.battle
  const {call,secondary,incoming,flight,escort}=crewCalls(s)
  const lines=[]
  const offer=patchOffer(s)
  let alert
  if(offer){
    const job=offer.unsafe?patchBlocked:offer.key[0].toUpperCase()+offer.key.slice(1)+' patch'
    const left=Math.min(offer.left,Math.max(0,s.deadline-s.time))
    alert={tone:'danger',title:patchCause(b)+' · '+job+' · '+left+' s left',
      reviewBreach:true,detail:(offer.unsafe?'':'1 kit · ')+patchTerms(s,offer)}
    if(call)lines.push(call[0]+' · '+(call[2]?'Resolve the patch decision first.':call[1]))
  }else if(call){
    const [title,detail,decision]=call
    if(decision){
      const cost=call===incoming?' On the chart, Evade works while paused and blocks fire for '+evadeSeconds+'s.':
        ' Withdrawal blocks fire until port.'
      alert={tone:'danger',title,detail:detail+cost,action:call===incoming?'evade':'breakOff',
        prompt:detail+' Time stays paused in Battle orders.'}
    }else if((call===incoming&&launchHold(s))||(call===flight&&b.flight.phase==='hunt')||
      (call===escort&&b.response.withdrawn&&!b.response.outcome))alert={tone:'hold',title,detail}
    else lines.push(title+' · '+detail)
  }
  if(secondary)lines.push(secondary.slice(0,2).join(' · '))
  // An escort warning can take the first slot during an existing launch hold.
  if(launchHold(s)&&incoming!==call&&incoming!==secondary)lines.push(incoming.slice(0,2).join(' · '))
  const impact=lastImpact(s)
  if(impact)lines.push(impact)
  // Keep routine Fleet traffic behind crew decisions and impact reports.
  const quiet=!alert&&!lines.length
  if(b.committed&&b.pending>s.time){
    const {work}=patrolWork(s)
    const report=work.find(job=>job.shown)
    if(report){
      lines.push(report.text)
      lines.push(trackedTarget(s)?'Track weapon [W] after closing orders. Home leaves the camera.':
        'Camera unavailable until the track returns. The weapon continues. Await the crew’s report.')
    }else lines.push(weaponName(b.committedKind)+' launched · Report due after the patrol deadline.')
    for(const job of work)if(!job.shown)lines.push(job.text)
    if(quiet&&report&&!holdingFire(b)){
      const sighting=sightingStatus(s)
      if(sighting)lines.push(sighting)
    }
  }else if(alert&&b.observation){
    // The weapon branch above already includes the observation clock.
    for(const job of patrolWork(s).work)lines.push(job.text)
  }
  if(alert&&b.patch?.remaining)lines.push(crewAssignment(s))
  if(holdingFire(b)){
    // A launched follow-up can end the threat without reversing Break off.
    const escortHold=escort&&call===escort&&b.response.withdrawn&&b.response.outcome!=='interrupted'
    const flightHold=flight&&call===flight&&b.flight.phase==='hunt'
    if(!escortHold&&!flightHold)lines.push(...weaponBrief(s))
    lines.push(...withdrawalReport(s,impact?b.weapon.targetId:null))
    return {alert,lines}
  }
  const horizon=!offer&&incoming?.[2]?evadeSeconds:launchHold(s)
  const summary=preparedSummary(s,horizon,scoping)
  if(summary){
    const sighting=quiet?sightingStatus(s):''
    const id=b.prepared.id,left=b.reportUntil?.[id]-s.time
    lines.push(summary)
    // The crew call covers the update deadline before and during evasion.
    if(left>0&&left<=horizon){
      if(!reportCovers(s,b.prepared,horizon))lines.push('If the order cancels, Sable keeps the round.')
      return {alert,lines}
    }
    if(scoping&&b.prepared.kind==='vls'){
      const select=b.selected===id?'then ':'reselect '+targets[id].name+' in Contacts, then '
      const hold=launchHold(s)?' Wait for evasion to end.':''
      lines.push('Close Orders, '+select+'leave lens ['+scopeKey+'].'+hold+' Launch manually in Weapons. Stand down keeps the round.')
    }else if(launchHold(s)){
      const confirm=b.selected===id?'':'Confirm '+targets[id].name+' in Contacts. '
      lines.push(confirm+'Launch manually in Weapons when evasion ends. Stand down keeps the round.')
    }else lines.push('Launch is manual in Weapons. Stand down keeps the round.')
    if(sighting)lines.push(sighting)
  }
  const released=releasedOrder(s)
  const idle=!alert&&!lines.length
  if(released)lines.push(released)
  if(idle)lines.push(...idleOrders(s,released,scoping,scopeKey))
  return {alert,lines}
}

// Inventory has no target. A public Fleet track can guide the next
// selection without starting the crew or assigning the round.
function magazineAdvice(s,choice,scoping){
  const b=s.battle
  const kelda=b.seen164?.C05&&s.contacts.find(v=>v.id==='C05'&&v.loss!==2)
  if(kelda&&reportSource(s,kelda)==='Fleet'){
    const select='Select Kelda in Contacts'
    if(!choice)return 'Fleet reported Kelda. '+select+'. No weapon prepared.'
    if(available(s,kelda,choice)){
      if(!reportCovers(s,kelda,prepSeconds[choice]))return 'Fleet track too short for '+names[choice]+' · '+select+' to review.'
      const next=scoping&&choice==='vls'?'.':', then press Prepare '+names[choice]+'.'
      return names[choice]+' chosen. No weapon prepared. Fleet report · '+select+next
    }
  }
  return choice?names[choice]+' chosen. No weapon prepared. Select a live contact in Contacts.':'Choose a round or inspect a report. No weapon prepared.'
}

function stationReading(button,reading,detail,label,round){
  const slot=button.lastElementChild
  text(slot,reading)
  if(round){
    if(slot.getAttribute('data-round')!==round)slot.setAttribute('data-round',round)
  }else if(slot.getAttribute('data-round'))slot.removeAttribute('data-round')
  if(detail){
    if(slot.getAttribute('data-detail')!==detail)slot.setAttribute('data-detail',detail)
  }else if(slot.getAttribute('data-detail'))slot.removeAttribute('data-detail')
  if(label){
    if(button.getAttribute('aria-label')!==label)button.setAttribute('aria-label',label)
  }else if(button.getAttribute('aria-label'))button.removeAttribute('aria-label')
}

// A magazine choice spends nothing. Inspection and a crew order can
// refer to different ships, but a launch must match the original order.
export function updateLaunch(s,$,act,paused,following,scoping=false,scopeKey='F',launchView='chart'){
  const b=s.battle,panel=$('tubePanel')
  panel.hidden=!b?.career?.war
  // Contacts follows inspection. Weapons stays with the crew's order.
  const v=panel.hidden?null:s.contacts.find(v=>v.id===b.selected)
  const inspected=v?.role==='Traffic'?'Traffic':v&&b.seen164?.[v.id]===true?v.name:''
  const contacts=$('contactToggle')
  const vessel=v?.role==='Traffic'&&(b.reports166||b.c?.transit)?vesselFor(b.c,v.id)?.name:''
  stationReading(contacts,inspected,vessel,inspected&&('Contacts · '+inspected+' selected'+(vessel?' · '+vessel+' · Observation only':'')))
  contacts.classList.toggle('inspecting',!!inspected)
  if(panel.hidden){
    stationReading($('ownWeapons'),'','','')
    // Other modes reuse the fire button and its accessible description.
    text($('launchCost'),'')
    act('fire').setAttribute('aria-describedby','launchCost')
    // These controls live in Contacts, outside the weapon drawer.
    act('submitSighting').hidden=true
    act('updateContact').hidden=true
    return
  }
  const prep=b.prepared,flight=b.committed
  const subjectId=flight??prep?.id??v?.id
  const target=targets[subjectId]
  const {hold,ready,same,canLaunch,restricted}=launchState(s,v,scoping)
  const fire=act('fire'),back=act('preparedContact'),track=act('updateContact')
  // The tracking bar already shows the report countdown during a chase.
  fire.hidden=flight?following:!same
  const leaveLens='Leave lens ['+scopeKey+']'
  fire.disabled=!canLaunch
  const description=canLaunch?'tubeNote launchCost':'launchCost'
  if(fire.getAttribute?.('aria-describedby')!==description)fire.setAttribute('aria-describedby',description)
  if(flight)fire.textContent='Report in '+clock(b.pending-s.time)
  else if(restricted)fire.textContent='VLS · Review only'
  else if(prep&&hold)fire.textContent='Launch suspended · '+hold+'s'
  else if(prep)fire.textContent=!same?'Select '+target.name:ready?'Launch · '+target.name:'Preparing · '+(prep.readyAt-s.time)+' s'
  back.hidden=!prep||same
  if(!back.hidden)text(back,'Select '+target.name+' and show Contacts')
  const left=b.reportUntil?.[v?.id]-s.time
  const send=act('submitSighting')
  send.hidden=!localSighting(s,b.selected)
  send.disabled=!!b.career.sighting
  if(!send.hidden)text(send,sightingLabel(b.career.sighting))
  const job=b.observation
  track.hidden=!canUpdate(s,v)&&!job?.id
  track.disabled=!!job||left<=updateSeconds
  if(!track.hidden)text(track,job?.id?'Updating '+s.contacts.find(u=>u.id===job.id).name+' · '+(job.until-s.time)+' s'+(paused?' · Paused':''):
    job?'Watch busy · '+(job.until-s.time)+' s':left<=updateSeconds?'Too late to update · Request a new report after expiry':
    'Update '+v.name+' once · '+(paused?updateSeconds+' s after resume':'Takes '+updateSeconds+' s'))
  const subject=v?.role==='Traffic'?'Traffic':v?.name
  const label=target?.name??subject
  const remainingTargets=remainingPatrolTargets(s)
  const withdrawn=holdingFire(b)
  // The restriction applies to the whole boat. Show it once in this drawer.
  text($('vlsLimit'),withdrawn?'':vlsLimit(b,remainingTargets))
  text($('weaponObjective'),'Objective · '+battleObjective(s,false))
  text($('tubeStatus'),b.ammo+' '+(b.ammo===1?'torpedo':'torpedoes')+' · '+vlsStock(b))
  const optional=secondaryTarget(b,subjectId)
  const launched=flight&&trackedTarget(s)
  // Use the same public identity as Contacts. Inspection never owns a shot.
  const heading=flight?(launched?'Launched at '+launched:'Launched · Track expired'):
    prep?'Target · '+label:v?.role==='Traffic'?'Inspecting · '+(vessel||inspected):
    label?'Selected · '+label:'No contact selected'
  text($('weaponTarget'),heading+(optional&&(!flight||launched)?' · Secondary target':''))
  // The active order owns the clock during inspection. After launch the
  // public outcome timer takes over, even if the contact is still visible.
  const trackTime=$('weaponWindow')
  const remaining=b.reportUntil?.[subjectId]-s.time
  trackTime.hidden=!!flight||!target||!b.seen164?.[subjectId]||!(remaining>0)||(!prep&&v?.loss===2)
  text(trackTime,trackTime.hidden?'':'Track · '+remaining+' s left')
  // The tube stays loaded while Contacts inspects another ship. Only
  // advertise launch readiness when the visible action is enabled.
  const loaded=ready&&!hold&&fire.disabled
  const inventory=!v&&!prep&&!flight&&!withdrawn
  // Only the public orders and confirmed losses can rule out a round here.
  // A saved preference remains in the journal even if it no longer applies.
  const noSurface=!remainingTargets.includes('C05')
  const noTargets=inventory&&!remainingTargets.length
  const choice=(noTargets||inventory&&noSurface&&b.choice==='vls')?null:b.choice
  const weapons=$('ownWeapons')
  // The boat cannot fire again even when an earlier shot is still running.
  // The flight strip and drawer keep reporting that shot separately.
  // Describe the order, not an action the Weapons button cannot perform.
  const selectionNeeded=loaded&&!same
  const reviewOnly=loaded&&same&&restricted
  const status=selectionNeeded?'Reselect ship':reviewOnly?'Review only':loaded?'Loaded':'Ready'
  const reading=withdrawn?'Hold fire':flight?(b.committedKind==='vls'?'In flight':'In water'):
    hold?'Hold · '+hold+'s':prep?ready?status:'Prep '+(prep.readyAt-s.time)+' s':
    names[choice]||'Standby'
  // Only the live track can name a launched round's target. The current
  // inspection and the stored launch name can both be misleading here.
  const kind=flight?b.committedKind:prep?.kind
  const round=kind&&!withdrawn?weaponName(kind):''
  const destination=flight?launched:label
  const detail=round&&(destination?'Target · '+destination:'Track expired')
  const spoken=destination?'Target '+destination:'Track expired'
  const instruction=selectionNeeded?' · Reselect ship in Contacts':
    reviewOnly?' · Review only · Leave lens ['+scopeKey+'] to launch in Weapons':''
  const state=loaded?'Loaded':reading
  stationReading(weapons,reading,detail,withdrawn?'Weapons · Hold fire · Launches locked until port':round&&('Weapons · '+round+' · '+state+' · '+spoken+instruction),round)
  weapons.classList.toggle('ordering',withdrawn||!!(round||hold))
  weapons.classList.toggle('ready',!fire.disabled)
  weapons.classList.toggle('loaded',!!loaded)
  const eligible=available(s,v)||available(s,v,'vls')
  const preview=inventory&&choice&&!hold&&stocked(b,choice)
  let choiceTooShort=false,trackFits=false
  for(const kind of Object.keys(names)){
    const button=act('prepare'+(kind==='vls'?'Vls':names[kind]))
    const enough=inventory||!v||reportCovers(s,v,prepSeconds[kind])
    const offered=inventory?stocked(b,kind)&&!noTargets&&!(kind==='vls'&&noSurface):available(s,v,kind)
    if(offered&&enough)trackFits=true
    button.hidden=!!prep||!!flight||!inventory&&!eligible
    button.disabled=!offered||!enough||scoping&&kind==='vls'
    const chosen=kind===choice
    if(chosen)choiceTooShort=offered&&!enough
    button.classList.toggle('magazineChoice',chosen)
    if(preview&&chosen)button.setAttribute('aria-describedby','launchCost')
    else button.removeAttribute('aria-describedby')
    if(inventory)button.setAttribute('aria-pressed',String(chosen))
    else button.removeAttribute('aria-pressed')
    button.title=roundCost(kind,b)
    let caption=(inventory?'Choose ':'Prepare ')+names[kind]+'\n'+prepSeconds[kind]+' s prep'
    if(kind==='heavy'&&b.career.heavySpent)caption='Heavy spent'
    if(kind==='vls'){
      if(b.vlsSpent)caption='VLS spent'
      else if(v?.id==='C05'&&v.kind==='sub'&&!noSurface)caption='VLS · Surface only'
      else if(noSurface||!offered)caption='VLS · '+vlsRule(b,remainingTargets,'Only target')
      else caption+=' · 1 left'
      if(!offered)button.title=caption
    }
    if(!inventory&&!button.disabled){
      const result=hitResult(s,v,kind)
      if(result)caption+=(kind==='vls'?' · ':'\n')+result+' on hit'
    }
    const action=scoping&&kind==='vls'&&offered&&enough?'Leave lens for VLS ['+scopeKey+']':
      offered&&!enough?names[kind]+' · Need >'+prepSeconds[kind]+'\u00a0s':caption
    text(button,(chosen&&button.disabled?'◆ ':'')+action)
  }
  act('standDown').hidden=!prep
  const cost=$('launchCost')
  cost.hidden=!prep&&!preview
  if(prep){
    const ordered=s.contacts.find(c=>c.id===prep.id)
    text(cost,launchCost[prep.kind]+hitEffect(s,ordered,prep.kind))
  }else text(cost,preview?roundCost(choice,b):'')
  const meter=$('tubeMeter')
  meter.hidden=!flight&&(!prep||ready)
  if(!meter.hidden){
    meter.max=flight?b.pending-b.departure:prepSeconds[prep.kind]
    meter.value=meter.max-Math.max(0,(flight?b.pending:prep.readyAt)-s.time)
  }
  const trackLine=orderTrack(s,prep,target,hold,!fire.disabled)
  $('orderTrack').hidden=!trackLine
  text($('orderTrack'),trackLine)
  const updateAdvice=v&&updateWindow(s,v)
  let note
  if(flight)note=weaponName(b.committedKind)+(b.committedKind==='vls'?' in flight':' in water')+(paused?' · Resume time for report':'')
  else if(hold&&!withdrawn){
    const round=prep&&weaponName(prep.kind)
    const tube=prep?round+(ready?' loaded':' preparing'):'No weapon prepared'
    const reason=b.incoming.phase==='miss'?'Evade launch hold':'Sable evading'
    note=[reason,tube,prep&&'Manual launch',!same&&'Launches suspended for '+hold+'s'].filter(Boolean).join(' · ')
  }
  else if(restricted){
    const next=same?leaveLens:'Reselect '+target.name+', then leave lens ['+scopeKey+']'
    note=(ready?'VLS loaded':'VLS preparing')+' · '+next+(ready?' to launch in Weapons':' to review in Weapons')
  }
  else if(loaded){
    const inspection=vessel||inspected
    const context=inspection?'Inspecting '+inspection+'. ':''
    const confirm=context+'Select '+target.name+' to confirm. Camera stays put. Weapons stays open for launch.'
    note=weaponName(prep.kind)+' loaded · '+(same?'Launch unavailable':confirm)
  }
  else if(prep){
    const phase=paused?'Paused with game':'Preparing'
    note=names[prep.kind]+' · '+(ready?'Ready to launch':phase+' · Manual launch')
    if(canLaunch){
      if(scoping)note+=' · Lens stays open'
      else if(launchView==='flight')note+=' · Helicopter view stays'
      else if(launchView==='follow')note+=prep.kind==='vls'?' · Camera follows missile':' · Camera follows torpedo'
      else if(following)note+=' · Launch ends impact view'
      else note+=launchView==='chart'?' · Chart stays open':' · View stays put'
      if(paused)note+=' · Launch keeps time paused'
    }
  }
  else if(withdrawn){
    // Withdrawal blocks another launch. A shot already away can still hit.
    const outcome=target&&b.seen164?.[v.id]===true&&recordedOutcome(s,v.id,s.time)
    note=outcome?outcome.replace(/^Damaged · /,v.name+' damaged at '):'Sable'
  }
  else if(noTargets)note='No eligible targets · No weapon prepared.'
  else if(inventory&&noSurface&&!choice)note=b.ammo?'Petrel · Torpedoes only. Select a live contact.':'No compatible rounds for Petrel'
  else if(inventory)note=magazineAdvice(s,choice,scoping)
  else if(v.role==='Traffic')note='Protected traffic · Hold fire'
  else if(v.loss===2)note=contactStatus(s,v)
  else if(!target||!eligible)note=!target||b.ammo?'Outside orders · Hold fire':'No compatible rounds'
  else if(updateAdvice)note=updateAdvice
  // A survey cannot reacquire the same ship until its current report expires.
  // Test timing before lens restrictions, which only change where VLS can be prepared.
  else if(!trackFits)note=job?'Track too short · Watch busy · '+(job.until-s.time)+' s':
    'Track too short · Request a new report after expiry in Contacts'
  else if(b.choice&&!available(s,v,b.choice))note=names[b.choice]+' unavailable for '+v.name+' · Prepare another round'
  else if(choiceTooShort)note=names[b.choice]+' · Track too short'
  else if(scoping&&b.choice==='vls')note='VLS selected · '+leaveLens+' to prepare in Weapons'
  else if(b.choice)note='Prepare '+names[b.choice]+' · '+roundCost(b.choice,b,hitEffect(s,v,b.choice))
  else note=roundAdvice(s,v,paused)
  if(withdrawn)note+=' · Launches locked until port'
  text($('tubeNote'),note)
}
