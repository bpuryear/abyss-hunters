import {contactStatus} from './contact-status.js'
import {eastReserved,reopenAt,morningTime,westReserved,westEnd} from './captain-calendar.js'
import {watchView} from './watch-view.js'
import {watchStart,watchEnd,bookingEnd,bookingIssue} from './cargo.js'
import {unlocked} from './withdrawal.js'
import {holdClock} from './hold-clock.js'
import {isPilot} from './permit104.js'
import {recalled} from './patrol-duty.js'
import {sternAt} from './stern.js'
import {inside} from './battle.js'
import {entryText} from './detour-preview.js'
import {clock} from './operations.js'
import {escortAt} from './crossing.js'
import {bergenGap,bergenNear,convoyAtOuter,occupied,transitConflict} from './traffic.js'

// The event display follows the original commitment across camera changes.
export function eventReadout(s){
  const b=s.battle
  if(b.duty){
    if(isPilot(b.duty)&&!b.duty.permit)return {title:'Pilot choice · 01:00',text:'East or West'}
    if(b.secured)return {title:'Return',text:s.goal.name}
    const gap=Math.ceil(Math.hypot(s.x-b.duty.x,s.y-b.duty.y))
    if(b.ocean112&&s.time<60)return {title:'Orders at 01:00',text:gap+' m from start'}
    if(b.duty.line!=null&&s.time>=180)return {title:'Hold to relief · 04:00',text:gap+' m from start'}
    return {title:'Due 03:00 · '+(recalled(s)?'Outside':'Inside')+' 900 m',text:gap+' m from start'}
  }
  if(b.withdrawnAt!=null&&!b.pending)return {title:'Withdrawal',text:s.goal.name+' · '+s.goal.hold+' s'}
  if(b.cargo&&!b.pending&&!unlocked(b)){
    const c=b.cargo
    if(c.watchAt!=null)return {title:'Arrival watch',text:c.state+' · Orders [W]',cargo:true}
    const offer=c.revisions&&s.time>=watchStart&&s.time<watchEnd&&['Inbound','Waiting','Resumed'].includes(c.state)
    if(offer&&s.time<bookingEnd&&!bookingIssue(s))return {title:'Kelda · '+c.state,text:'Pilot [W] · '+clock(bookingEnd-s.time),cargo:true}
    return {title:'Kelda · '+c.state,text:offer?'Orders [W] · '+clock(watchEnd-s.time):'Orders [W]',cargo:true}
  }
  const id=b.committed??b.lastEvent
  const v=s.contacts.find(v=>v.id===id)
  if(!v)return {title:'Torpedoes',text:b.ammo+' aboard'}
  if(b.pending)return {title:b.committedKind==='vls'?'VLS in flight':'Torpedo in water',text:v.name+' · '+clock(b.pending-s.time),id}
  if(b.wake?.missed)return {title:'Contact lost',text:v.name+' · Miss',id}
  const title=(b.prepared?'Last impact · ':'Impact · ')+clock(v.hit)
  const outcome=b.career?.war?contactStatus(s,v):v.loss===2?'Lost':'Damaged'
  return {title,text:v.name+' · '+outcome,id}
}

export function laneReadout(s,lane,span=(start,end)=>clock(start)+'–'+clock(end)){
  s=watchView(s)
  const {sweep,traffic:t}=s.battle
  const crossing=lane==='main'&&occupied(t,s.time)
  const held=escortAt(s,lane)
  const inbound=sweep?.lane===lane&&!sweep.done&&!held
  const title=t[lane].name
  if(s.battle.blockedLane===lane)return {title,closed:true,text:'Blocked · Clearance unknown'}
  if(lane==='alternate'&&westReserved(s))return {title,closed:true,text:'Closed · Morrow · '+clock(westEnd-s.time)+' left'}
  if(lane==='main'&&eastReserved(s))return {title,closed:true,text:'Closed · North Haven traffic · '+clock(reopenAt-morningTime(s))+' left'}
  if(lane==='alternate'&&s.battle.civilianCrossing){
    const member=convoyAtOuter(s)
    // A scheduled departure for Tern says nothing about when civilians clear.
    if(member)return {title,text:'Convoy · '+member.name+(held?' + Tern':' in circle'),closed:true}
    if(held)return {title,text:'Tern · '+clock(sweep.clear-s.time)+' left · no convoy',closed:true}
    if(inbound)return {title,text:'Tern '+span(sweep.enter,sweep.clear)+' · no convoy',inbound:true}
    if(bergenNear(s)){
      // Compare the last two public fixes. The direction is independent of
      // whether the circle is occupied and makes no promise of future entry.
      const ship=s.battle.convoy.members.find(v=>v.id==='G2')
      const prior=sternAt(ship,1)
      const gate=t.alternate,gap=bergenGap(s)
      const change=gap+gate.radius-Math.hypot(prior.x-gate.x,prior.y-gate.y)
      const delayed=s.battle.convoy.members.find(v=>v.job==='Yielding')
      if(delayed)return {title,text:'Clear now · '+delayed.name+' yielding',inbound:true}
      const motion=!s.time||Math.abs(change)<.01?'':change<0?' approaching':' moving away'
      const distance=gap<1?'Less than 1 m':Math.ceil(gap)+' m'
      return {title,text:'Clear now · Bergen'+(motion||' nearby'),detail:distance+' from the circle edge'}
    }
    return {title,text:s.battle.reports166?'No traffic':'Circle clear now',clear:true}
  }
  if(lane==='main'&&(inbound||held)&&s.time<t.opens){
    const overlaps=sweep.enter<=t.opens&&sweep.clear>=t.closes
    if(overlaps){
      const start=Math.min(t.closes,sweep.enter),end=Math.max(t.opens,sweep.clear)
      if(s.time>=start){
        const reason=held&&crossing?'Tern + transit':held?'Tern then transit':'Transit then Tern'
        return {title,text:reason+' · '+clock(end-s.time)+' left',closed:true}
      }
      return {title,text:'Tern + transit · '+span(start,end),inbound:true}
    }
  }
  if(held||crossing){
    const end=Math.max(held?sweep.clear:0,crossing?t.opens:0)
    const reason=held&&crossing?'Tern + transit':held?'Tern holds':'Closed · Crossing traffic'
    const remaining=end-s.time
    const timer=!held&&remaining<60?remaining+' s':clock(remaining)
    return {title,text:reason+' · '+timer+' left',closed:true}
  }
  // Disjoint future closures share one line. Announce the earlier one first.
  if(lane==='main'&&s.time<t.closes&&(!inbound||t.closes<sweep.enter))
    return {title,text:(s.battle.reports166?'Traffic ':'Clear · closes ')+span(t.closes,t.opens)}
  if(inbound)return {title,text:'Tern inbound · '+span(sweep.enter,sweep.clear),inbound:true}
  return {title,text:'Open'}
}

export function holdStatus(s,lane){
  if(!unlocked(s.battle))return s.battle.reports166?'Finish objective first':'Hold locked'
  if(lane.closed)return 'Hold blocked'
  if(!inside(s))return 'Hold starts inside'
  return 'Hold '+s.battle.plan.seconds+'/'+s.goal.hold+' s'
}

export function updateWatchLine(s,$,act,follow,projection,commandLine,reset){
  const event=commandLine??eventReadout(s)
  const eventButton=act('watchEvent')
  eventButton.disabled=!event.id&&!event.station&&!event.cargo
  eventButton.title=event.cargo?'Review cargo orders (W)':event.station?'Review station orders and shore relief (W)':commandLine?'Sable’s current orders and posted hold. Estimates exclude new delays, changes of pilot and damage.':'Watch this event in Exterior (W)'
  for(const tone of ['normal','warning','uncertain','tight']){
    eventButton.classList.toggle('command-'+tone,commandLine?.tone===tone)
  }
  eventButton.firstElementChild.textContent=event.title
  eventButton.lastElementChild.textContent=event.text
  eventButton.classList.toggle('live',!!s.battle.pending)
  act('cuts').textContent=follow?'Auto camera · On':'Auto camera · Off'
  act('cuts').setAttribute('aria-pressed',follow)
  const budget=holdClock(s)
  let compactReturn
  for(const lane of ['main','alternate']){
    const info=laneReadout(s,lane)
    const chosen=s.battle.traffic.diverted===(lane==='alternate')
    const el=$(lane+'Lane')
    el.classList.toggle('selectedExit',chosen)
    const via=chosen&&!s.battle.waypoint?.stop&&s.battle.waypoint
    const eta=projection?.arrival
    const arrived=chosen&&s.battle.bluewater&&inside(s)
    const projected=!arrived&&(via||chosen&&s.battle.bluewater&&eta)
    const conflict=chosen&&s.battle.bluewater&&transitConflict(s,eta)
    const crossing=chosen&&s.battle.civilianCrossing
    const holding=chosen&&s.battle.plan.seconds>0
    const timing=s.battle.reports166&&arrived&&!unlocked(s.battle)?' · Inside':holding?' · '+holdStatus(s,info):arrived?(crossing?' · Inside · '+holdStatus(s,info):' · On station'):projected?(eta?' · ETA '+clock(s.time+eta):' · '+entryText(s,projection)):''
    const booked=(s.battle.exitBooking?.lane??s.battle.cargo?.reservedLane)===lane
    const marker=s.battle.exitBooking?' · Booked':' · Pilot'
    const bothLocked=s.battle.cargo?.revisions&&!unlocked(s.battle)
    const locked=chosen&&!unlocked(s.battle)&&!timing&&!via
    el.firstElementChild.textContent=(via?'W1 → ':chosen?'◆ ':'')+(via&&!eta?info.title.split(' ')[0]:info.title)+(locked&&!s.battle.reports166?' · Hold locked':timing)
    const future=chosen&&!arrived&&s.battle.reports166&&!unlocked(s.battle)
    if(future||s.battle.duty?.handedAt||s.battle.traffic.main.hold!==s.battle.traffic.alternate.hold){
      const name=info.title.split(' ')[0]
      const duration=s.battle.traffic[lane].hold
      const tail=holding?' · '+s.battle.plan.seconds+'/'+duration+' s':duration+' s'+(projected&&eta?' · '+clock(s.time+eta):locked&&!future?' · Step 2':'')
      const location=arrived&&s.battle.patrol204&&!unlocked(s.battle)?' · Inside':''
      if(!via)el.firstElementChild.textContent=(future?'◆ Return · ':chosen?'◆ ':'')+name+location+(holding?'':location?' · Hold ':' · ')+tail
    }
    const short=chosen&&budget&&budget.margin<0
    el.firstElementChild.id=short?'holdClock':''
    if(short){
      el.firstElementChild.textContent='◆ '+budget.lane+' · '+budget.needed+'s hold · '+(-budget.margin)+'s short'
    }
    el.firstElementChild.title=short?budget.left+'s left under current terms. Hold '+budget.status+'. Excludes travel and closures.':projected?'Projected entry on the battle clock, excluding future incidents and closures':''
    const open=!bothLocked&&chosen&&!unlocked(s.battle)&&!locked?'Route open · Hold locked':info.title+' open'
    let status=info.text
    if(conflict&&!info.closed&&!info.inbound)status='Clear · '+conflict.toLowerCase()
    else if(!bothLocked&&crossing&&!arrived&&info.clear)status='Circle clear · '+holdStatus(s,info)
    else if(status==='Open')status=open
    if(!bothLocked&&!unlocked(s.battle)&&!info.closed&&!info.inbound&&!conflict){
      if(lane==='main'&&s.time<s.battle.traffic.closes)status='Traffic '+clock(s.battle.traffic.closes)+'–'+clock(s.battle.traffic.opens)
      else if(info.clear||info.text==='Open')status=chosen?'Finish objective first':'Alternate exit'
    }
    el.lastElementChild.textContent=status
    el.lastElementChild.title=conflict&&!info.closed?
      info.text+'. '+conflict+'. Transit clears at '+clock(s.battle.traffic.opens)+'.':info.detail?'Bergen · '+info.detail+'. Direction reflects the last second of travel.':''
    const lost=reset?.lane===lane&&!short
    el.classList.toggle('holdReset',lost)
    if(lost){
      const name=info.title.split(' ')[0]
      const need=s.battle.traffic[lane].hold
      el.firstElementChild.textContent=(chosen?'◆ ':'')+name+' · '+reset.seconds+' s lost · '+(reset.route?'Route change':'Need '+need+' s')
      if(chosen&&!reset.route&&!info.closed&&!conflict&&!info.inbound&&!inside(s)){
        el.lastElementChild.textContent='Left circle · Return to restart'
      }
      el.firstElementChild.title=clock(reset.time)+' · '+reset.detail+'. Hold '+name+' for '+need+' uninterrupted seconds.'
    }
    // A booking belongs to a passage, even if Sable changes course.
    // Keep the route diamond, warnings and traffic line independent.
    el.classList.toggle('booked',booked)
    const heading=el.firstElementChild
    const name=info.title.split(' ')[0]
    if(bothLocked&&!short&&!lost){
      const route=(chosen?'◆ ':'')+(via?'W1 → ':'')+name+(booked?marker:'')
      const when=projected&&eta?' · '+clock(s.time+eta):''
      heading.textContent=route+' · '+s.battle.traffic[lane].hold+' s'+when+' · Hold locked'
      heading.title='Both holds unlock on mission completion or withdrawal. '+heading.title
    }else if(booked){
      heading.textContent=heading.textContent.replace(name,name+marker)
    }
    if(booked)heading.title=('Pilot reserved at '+info.title+'. '+heading.title).trim()
    // A plain future exit can carry the full return instruction in the
    // corner HUD. Never overwrite a booking, waypoint, warning or ETA.
    if(future&&!s.battle.waypoint&&!short&&!lost&&!booked&&!bothLocked&&!holding&&!eta){
      compactReturn={heading,text:'◆ Return · '+name+' · Hold '+s.battle.traffic[lane].hold+' s'}
    }
    el.classList.toggle('via',!!via)
    el.classList.toggle('closed',!!info.closed)
    el.classList.toggle('inbound',!info.closed&&(!!info.inbound||!!conflict))
  }
  return compactReturn
}
