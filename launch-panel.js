import {launchHold} from './incoming-watch.js'
import {holdingFire} from './escort-response.js'
import {contactStatus} from './contact-status.js'
import {secondaryTarget} from './captain-watch.js'
import {targets} from './war-patrol.js'
import {available,prepSeconds} from './breakwater.js'
import {clock} from './operations.js'
import {expiredOrder,localSighting,canUpdate,reportCovers,stocked,updateSeconds} from './contact-watch.js'

const names={single:'Single',heavy:'Heavy',vls:'VLS'}
const costs={
  single:'One torpedo · one hit',
  heavy:'One torpedo + the only heavy upgrade for both patrols · two hits',
  vls:'One independent round per departure · one hit on a surface ship'
}
const text=(el,value)=>{if(el.textContent!==value)el.textContent=value}

// The assigned crew follows the original report even during inspection.
// Keep ticking seconds outside the live status announcement.
function orderTrack(s,prep,target,hold,canLaunch){
  const b=s.battle,job=b.observation
  if(!prep){
    // Reuse the recorded cancellation, including after reload. An old
    // report alone does not prove a round was ever prepared.
    const index=!b.committed?s.log.indexOf(expiredOrder):-1
    return index>=0&&s.time-s.logTimes[index]<8?'Track expired · Order cancelled · Round retained':''
  }
  const left=b.reportUntil?.[prep.id]-s.time
  if(!(left>0))return ''
  if(job?.id===prep.id)return 'Updating '+target.name+' · '+(job.until-s.time)+' s · Track expires in '+left+' s'
  if(left>Math.max(hold,2*updateSeconds)){
    const card=b.reports166?.find(r=>r.id===prep.id)
    return card?.station==='Track'&&s.time-card.time<8?target.name+' track updated · '+left+' s left':''
  }
  const select=canLaunch?'To wait longer, choose':b.selected===prep.id?'Choose':'Select '+target.name+', then choose'
  const action=left<=updateSeconds?'Too late to update':
    job?'Watch busy · '+(job.until-s.time)+' s':
    select+' Update in Contacts'+(left===updateSeconds+1?' now':'')+' · '+updateSeconds+' s'
  return action+' · Order cancels in '+left+' s'
}

// Continue and Weapons must agree even while inspecting a different report.
function launchState(s,v){
  const prep=s.battle.prepared,hold=launchHold(s)
  const ready=prep&&prep.readyAt<=s.time
  const same=prep&&prep.id===v?.id
  return {hold,ready,same,canLaunch:!!(ready&&same&&!hold&&available(s,v,prep.kind))}
}

export function preparedSummary(s){
  const b=s.battle,prep=b.prepared
  if(!prep||!b.seen164?.[prep.id])return ''
  const {hold,ready,same,canLaunch}=launchState(s,s.contacts.find(v=>v.id===b.selected))
  const target=targets[prep.id].name
  const round=prep.kind==='vls'?'VLS':names[prep.kind]+' torpedo'
  const state=!ready?'Preparing · '+(prep.readyAt-s.time)+' s left':
    canLaunch?'Ready to launch':!same&&!hold?'Loaded · Reselect to launch':'Loaded · Launch suspended'
  const left=b.reportUntil?.[prep.id]-s.time
  const expiry=left>0&&left<=Math.max(hold,2*updateSeconds)?' · Track expires in '+left+' s':''
  return round+' · Target '+target+' · '+state+expiry
}

// A magazine choice spends nothing. Inspection and a crew order can
// refer to different ships, but a launch must match the original order.
export function updateLaunch(s,$,act,paused,following){
  const b=s.battle,panel=$('tubePanel')
  panel.hidden=!b?.career?.war
  if(panel.hidden){
    // These controls live in Contacts, outside the weapon drawer.
    act('submitSighting').hidden=true
    act('updateContact').hidden=true
    return
  }
  const v=s.contacts.find(v=>v.id===b.selected)
  const prep=b.prepared,flight=b.committed
  const subjectId=flight??prep?.id??v?.id
  const target=targets[subjectId]
  const {hold,ready,same,canLaunch}=launchState(s,v)
  const fire=act('fire'),back=act('preparedContact'),track=act('updateContact')
  // The tracking bar already shows the report countdown during a chase.
  fire.hidden=flight?following:!same
  fire.disabled=!canLaunch
  if(flight)fire.textContent=target.name+' · '+clock(b.pending-s.time)
  else if(prep&&hold)fire.textContent='Launch suspended · '+hold+'s'
  else if(prep)fire.textContent=!same?'Select '+target.name:ready?'Launch · '+target.name:'Preparing · '+(prep.readyAt-s.time)+' s'
  back.hidden=!prep||same
  if(!back.hidden)text(back,'Select '+target.name+' in Contacts')
  const left=b.reportUntil?.[v?.id]-s.time
  const send=act('submitSighting')
  send.hidden=!localSighting(s,b.selected)
  send.disabled=!!b.career.sighting
  if(!send.hidden)text(send,send.disabled?'Kelda sighting accepted':'Send Kelda sighting to Fleet')
  const job=b.observation
  track.hidden=!canUpdate(s,v)&&!job?.id
  track.disabled=!!job||left<=updateSeconds
  if(!track.hidden)text(track,job?.id?'Updating '+s.contacts.find(u=>u.id===job.id).name+' · '+(job.until-s.time)+' s':
    job?'Watch busy · '+(job.until-s.time)+' s':left<=updateSeconds?'Too late to update · Request a new report after expiry':
    'Update '+v.name+' track · '+updateSeconds+' s')
  const subject=v?.role==='Traffic'?'Traffic':v?.name
  const label=target?.name??subject
  text($('tubeStatus'),b.ammo+' '+(b.ammo===1?'torpedo':'torpedoes')+' · '+(b.vlsSpent?0:1)+' VLS')
  const optional=secondaryTarget(b,subjectId)
  const heading=flight?'Launched at '+label:prep?'Order · '+label:label?'Selected · '+label:'No contact selected'
  text($('weaponTarget'),heading+(optional?' · Secondary target':''))
  // The tube stays loaded while Contacts inspects another ship. Only
  // advertise launch readiness when the visible action is enabled.
  const loaded=ready&&!hold&&fire.disabled
  const weapons=$('ownWeapons')
  text(weapons.lastElementChild,flight?'In flight':hold?'Hold · '+hold+'s':prep?ready?(loaded?'Loaded · ':'Ready · ')+label:'Prep '+(prep.readyAt-s.time)+' s':names[b.choice]||'Standby')
  weapons.classList.toggle('ordering',!flight&&!!(prep||hold))
  weapons.classList.toggle('ready',!fire.disabled)
  weapons.classList.toggle('loaded',!!loaded)
  const inventory=!v&&!prep&&!flight&&!holdingFire(b)
  const eligible=available(s,v)||available(s,v,'vls')
  for(const kind of Object.keys(names)){
    const button=act('prepare'+(kind==='vls'?'Vls':names[kind]))
    const enough=inventory||!v||reportCovers(s,v,prepSeconds[kind])
    const offered=inventory?stocked(b,kind):available(s,v,kind)
    button.hidden=!!prep||!!flight||!inventory&&!eligible
    button.disabled=!offered||!enough
    const chosen=kind===b.choice
    button.classList.toggle('magazineChoice',chosen)
    if(inventory)button.setAttribute('aria-pressed',String(chosen))
    else button.removeAttribute('aria-pressed')
    button.title=costs[kind]
    const caption=kind==='vls'?(b.vlsSpent?'VLS spent':!offered?v?.kind==='sub'?'VLS · Surface only':'VLS · Hold fire':'VLS · 8 s · 1 left'):
      kind==='heavy'&&b.career.heavySpent?'Heavy spent':names[kind]+' · '+prepSeconds[kind]+' s'
    text(button,offered&&!enough?names[kind]+' · Need >'+prepSeconds[kind]+' s':(chosen?'◆ ':'')+caption)
  }
  act('standDown').hidden=!prep
  const meter=$('tubeMeter')
  meter.hidden=!flight&&(!prep||ready)
  if(!meter.hidden){
    meter.max=flight?b.pending-b.departure:prepSeconds[prep.kind]
    meter.value=meter.max-Math.max(0,(flight?b.pending:prep.readyAt)-s.time)
  }
  const trackLine=orderTrack(s,prep,target,hold,!fire.disabled)
  $('orderTrack').hidden=!trackLine
  text($('orderTrack'),trackLine)
  let note
  if(flight)note=(b.committedKind==='vls'?'VLS in flight':'Torpedo running')+' · Await report'
  else if(hold){
    const round=prep&&(prep.kind==='vls'?'VLS':names[prep.kind]+' torpedo')
    const tube=prep?round+(ready?' loaded':' preparing'):'No weapon prepared'
    const reason=b.incoming.phase==='miss'?'Evade launch hold':'Sable evading'
    note=[reason,tube,prep&&'Manual launch',!same&&'Launches suspended for '+hold+'s'].filter(Boolean).join(' · ')
  }
  else if(loaded)note=names[prep.kind]+(prep.kind==='vls'?'':' torpedo')+' loaded · '+(same?'Launch unavailable':'Reselect to enable launch')
  else if(prep){
    const phase=paused?'Paused with game':'Preparing'
    note=names[prep.kind]+' · '+(ready?'Ready to launch':phase+' · Manual launch')
  }
  else if(holdingFire(b))note='Attack abandoned · Hold fire until port'
  else if(inventory)note=b.choice?costs[b.choice]+' · Select a live contact':'Choose a round or inspect a report. No weapon prepared.'
  else if(v.role==='Traffic')note='Protected traffic · Hold fire'
  else if(v.loss===2)note=contactStatus(s,v)
  else if(!target||!eligible)note=!target||b.ammo?'Outside orders · Hold fire':'No compatible rounds'
  else if(left<=24&&!job&&left>updateSeconds)note='Use Contacts to update this track before it expires.'
  else if(b.choice&&!available(s,v,b.choice))note=names[b.choice]+' unavailable for '+v.name+' · Choose another round'
  else if(b.choice)note='Prepare '+names[b.choice]+' · '+costs[b.choice]
  else note=v.loss?'Damaged · One more hit will sink her':b.career.heavySpent?'Two single hits to sink':'Two hits to sink · Heavy delivers both once per operation'
  text($('tubeNote'),note)
}
