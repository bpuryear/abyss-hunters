import {contactStatus,shotReceipt} from './contact-status.js'
import {reportCovers} from './contact-watch.js'
import {weaponTrack} from './weapon-track.js'
import {status} from './breakwater.js'
import {clock} from './operations.js'
import {cards} from './resonance.js'
import {watchView} from './watch-view.js'

export function wakePanel(w){
  return `<div id="wakePanel">
    ${cards.map(({name,color},i)=>{
      const selected=w.card===i&&w.stock[i]>0
      return `<button data-card="${i}" style="--signal:${color}" aria-pressed="${selected}" ${w.stock[i]?'':'disabled'}>
        <b>${name}</b><span>${selected?'Selected':''}</span><strong>× ${w.stock[i]}</strong></button>`
    }).join('')}</div>`
}

export function updateWake(s,$,act,paused,following,returnZoom=null,openingTrack=false){
  const b=s.battle,w=b?.wake,run=w?.run
  const load=act('loadout'),box=$('wakeRun')
  const result=$('wakeResult')
  const track=weaponTrack(s)
  const follow=act('trackWeapon')
  follow.hidden=!track?.visible
  const impactAvailable=!!(track?.visible&&track.impact)
  box.classList.toggle('impactReview',impactAvailable)
  follow.classList.toggle('viewImpact',impactAvailable&&!following&&!openingTrack)
  if(track){
    const vertical=track.type==='vls'
    load.hidden=result.hidden=true
    box.hidden=false
    box.style.setProperty('--signal',vertical?'#ffb16b':'#74e7ff')
    // Losing the public contact cuts the camera, not the committed shot.
    const target=track.visible?track.targetName:'Track expired'
    // Keep the same wording after the incoming threat resolves, including
    // when the captain restores midway through the outgoing shot.
    const overlap=!vertical&&b.incoming?.confirmed!=null&&track.start<(b.incoming.at??Infinity)
    // The Fleet receipt and the player's pending weapon can share the chart.
    const weapon=vertical?'VLS':'Torpedo'
    const outgoing=vertical?'Your VLS':'Your torpedo'
    const running=!track.visible&&!track.impact
    const owner=running?outgoing+(vertical?' in flight':' running'):!track.impact||overlap?outgoing:weapon
    const subject=track.visible&&s.contacts.find(v=>v.id===track.targetId)
    const receipt=track.impact&&!subject?shotReceipt(s,track):''
    const title=receipt?owner+' report · No live track':owner+' · '+target
    if($('wakeTitle').textContent!==title)$('wakeTitle').textContent=title
    const stamp=clock(track.end)
    const impact=b.prepared?'Last impact '+stamp:'Impact'
    $('wakePlan').textContent=!track.impact?clock(track.end-s.time)+' to report':
      !subject?receipt||'Report logged':subject.loss===2?contactStatus(s,subject)+' · '+stamp:
      impact+' · '+contactStatus(s,subject)
    // A track may lapse while the shot continues. A timely renewal covers
    // the report even when the original sighting has only seconds left.
    const left=b.reportUntil?.[track.targetId]-s.time
    const short=subject&&!track.impact&&left>0&&!reportCovers(s,subject,track.end-s.time)
    $('wakeView').textContent=short?'Track expires in '+clock(left):''
    const home=returnZoom?'Return to lens · '+returnZoom+'× [Home]':'Return to Sable [Home]'
    follow.textContent=following||openingTrack?home:track.impact?'View impact [W]':'Track weapon [W]'
    if(following){
      $('watch').firstElementChild.textContent=track.visible?'Target · '+target:target
      $('watch').lastElementChild.textContent=track.impact?'Impact camera':short?'Camera ends when track expires':vertical?'VLS camera':overlap?'Your torpedo':'Torpedo camera'
      $('watch').classList.remove('urgent')
    }
    return
  }
  result.hidden=!w?.last||!!run||$('sea').hidden||s.time-w.lastAt>=5
  if(!result.hidden){
    result.classList.toggle('miss',!!w.missed)
    const unit=watchView(s).contacts.find(v=>v.id===b.lastEvent)
    const completed=b.secured===w.lastAt&&w.lastAt!=null
    const outcome=w.missed?'No impact':b.career?.war&&unit?.loss===2?contactStatus(s,unit):completed?'Objective complete':unit?status(unit):'Report logged'
    // Legacy journals can include a score in w.last. Show only the dated outcome.
    const text=[clock(w.lastAt),unit?.name,outcome].filter(Boolean).join(' · ')
    if(result.textContent!==text)result.textContent=text
  }
  load.hidden=!w||!!run||!!b.career?.war
  box.hidden=!run
  if(!w)return
  const type=cards[run?.card??w.card]
  if(!run){
    load.disabled=!b.ammo
    load.title=b.ammo?'Choose ammo':'Out of ammo'
    load.innerHTML='<small>Ammo · '+b.ammo+'</small><strong>'+(b.ammo?type.name+' × '+w.stock[w.card]:'Empty')+'</strong>'
    return
  }
  const title=b.career?.war?(b.committedKind==='heavy'?'Heavy':'Single')+' · Torpedo running':type.name+' · Pending'
  if($('wakeTitle').textContent!==title)$('wakeTitle').textContent=title
  box.style.setProperty('--signal',type.color)
  $('wakePlan').textContent=b.career?.war?clock(b.pending-s.time)+' to report':s.goal.name
  const visible=watchView(s).contacts.find(v=>v.id===b.committed)
  $('wakeView').textContent=following?'Home · Sable':visible&&b.pending-s.time>2?'Camera · W':''
  if(following){
    $('watch').firstElementChild.textContent=visible?.name??'Sable'
    $('watch').lastElementChild.textContent='Torpedo camera'
    $('watch').classList.remove('urgent')
  }
}
