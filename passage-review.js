import {crewCalls} from './crew-call.js'
import {evadeTimeLeft} from './incoming-watch.js'
import {patchOffer} from './patch.js'
import {exitDistance} from './arrival-status.js'
import {manualOrders} from './helm-action.js'
import {bookExit,exitOffer} from './return-pilot.js'
import {pilotReservation,pilotOutcome} from './convoy-impact.js'
import {unlocked} from './withdrawal.js'
import {speedLimit} from './speed-limit.js'
import {order} from './sim.js'
import {waterPreview} from './damage-sheet.js'
import {clock} from './operations.js'
import {incompleteAssignment,statementNotice} from './captain-watch.js'
import {patrolRemaining,campaignStamp,patrolTraffic,patrolUTC,utc,ceasefireAt} from './captain-calendar.js'
import {inside} from './battle.js'
import {laneReadout,holdStatus} from './watch-line.js'
import {holdWindow,passageWindows,projectHold} from './passage-window.js'
import {transitConflict} from './traffic.js'
import {condition,pumpLimit} from './integrity.js'

// Preserve the heading-to-actions tab order when all readings fit.
export function observeForecasts(panel){
  const readings=panel.querySelector('.routeReadings')
  const measure=()=>{
    readings.tabIndex=readings.scrollHeight>readings.clientHeight?0:-1
  }
  measure()
  const observer=new ResizeObserver(()=>{
    if(!readings.isConnected||!panel.open)observer.disconnect()
    else measure()
  })
  observer.observe(readings)
}

// Booking changes the hold, not the path. Reuse visits to the destination
// even when the player books the other exit before switching to this one.
function bookingOutcome(s,visits,schedule,divert=false){
  if(schedule.unknown||!exitOffer(s))return
  const booked=structuredClone(s)
  if(!bookExit(booked)||divert&&!order(booked,'selectExit'))return
  const finish=holdWindow(booked,visits,schedule)
  if(finish)return {finish,hold:booked.goal.hold}
}

function estimate(s,live,schedule=passageWindows(s),restartSpeed){
  const {projection,finish,noWindow,eta,visits}=projectHold(s,schedule,restartSpeed)
  const career=s.battle.career
  const bookedFinish=s===live&&career&&!career.ferry&&!career.legacy&&eta
    ? bookingOutcome(s,visits,schedule)?.finish : undefined
  // Count only consecutive clear ticks immediately before the posted closure.
  // Arrival alone cannot tell us about an earlier interruption or re-entry.
  const closure=schedule.windows.find(w=>w.campaign&&w.start>s.time&&w.start<finish)
  let lostHold=0
  if(closure&&unlocked(s.battle)){
    let t=closure.start-1
    while(t>s.time&&visits[t-s.time]&&!schedule.windows.some(w=>t>=w.start&&t<w.end)){
      lostHold++
      t--
    }
    if(t===s.time)lostHold+=s.battle.plan.seconds
  }
  const {traffic,convoy}=s.battle
  let revised
  if(s.battle.ocean111&&!s.battle.exitBooking&&!s.battle.cargo?.reservedLane&&!s.battle.missedPilot&&convoy.splitAt&&!convoy.arrivedAt&&traffic.main.hold!==traffic.alternate.hold&&!s.battle.plan.seconds){
    const hold=traffic.diverted?traffic.main.hold:traffic.alternate.hold
    const changed={...s,goal:{...s.goal,hold}}
    // Even an unknown crossing cannot make Sable arrive sooner. Each hold
    // credits the entry tick, and a transfer requires zero accrued credit.
    const minLate=eta?Math.max(0,s.time+eta+hold-1-s.deadline):0
    revised={hold,minLate,finish:projectHold(changed,schedule,restartSpeed).finish}
  }
  const arrived=inside(s)
  const publicClock=career?.war||career&&!career.ferry&&!career.legacy&&!statementNotice(s)
  const lane=laneReadout(live,s.battle.traffic.diverted?'alternate':'main',publicClock?patrolTraffic(live):undefined)
  const conflict=transitConflict(s,eta)
  const remaining=s.goal.hold-s.battle.plan.seconds
  const minLate=eta?s.time+eta+remaining-1-s.deadline:0
  const late=!!eta&&(minLate>0||
    !!conflict&&s.battle.traffic.opens+s.goal.hold-1>s.deadline)
  return {distance:Math.hypot(s.goal.x-s.x,s.goal.y-s.y)-s.goal.radius,minLate,revised,required:s.goal.hold,projection,lane,eta,late,conflict,schedule,finish,bookedFinish,lostHold,noWindow,hold:holdStatus(s,lane),entry:arrived?'On station':eta?clock(s.time+eta):'No entry'}
}

export function needsPassageReview(s){
  return !!s?.battle?.civilianCrossing||!!(s?.single&&s.battle?.traffic&&s.battle.plan.seconds>0)
}

function canGuideReturn(s){
  const b=s.battle,c=b.career
  return c&&!c.ferry&&!c.legacy&&manualOrders(s)&&!s.result&&!s.repairing&&
    !b.guided&&!b.waypoint&&s.targetSpeed>0&&!inside(s)
}

// Use the same two journal orders for the preview and the explicit action.
export function guideReturn(s,apply){
  if(!canGuideReturn(s))return false
  const speed=s.targetSpeed
  apply(s,'guide')
  apply(s,'speed',speed)
  return true
}

export function comparePassages(s){
  if(!needsPassageReview(s)||s.result||s.repairing)return
  // The radio event precedes exit credit on its tick. Compare only the
  // preceding full ticks, without shortening the live patrol or its save.
  const career=s.battle.career
  const statement=career&&!career.ferry&&statementNotice(s)
  if(statement)s={...s,deadline:ceasefireAt-1}
  const proposed=structuredClone(s)
  if(!order(proposed,manualOrders(s)?'selectExit':'divert'))return
  const current=estimate(s,s)
  const crew=[]
  function preview(boat,label,route){
    const water=waterPreview(boat)
    const lost=water.lost??waterPreview(boat,undefined,undefined,s.deadline-s.time).lost
    const lossAt=lost?s.time+lost:undefined
    crew.push({label,water:water.level,lossAt,entry:route.entry,finish:route.finish,unknown:route.schedule.unknown})
    return lossAt
  }
  let lossAt
  if(condition(s.battle.own).flooding&&!s.battle.patch?.remaining){
    lossAt=preview(s,s.battle.pumping?'Pumping':'Keep',current)
    const pump=structuredClone(s)
    if(order(pump,'pump'))preview(pump,s.battle.pumping?'Pumps off':'Pump',estimate(pump,s,current.schedule))
    if(s.repairs){
      const repair=structuredClone(s)
      order(repair,'repair')
      if(repair.repairing)preview(repair,'Repair',estimate(repair,s,current.schedule,manualOrders(s)?undefined:s.targetSpeed))
    }
  }else if(s.battle.patch?.remaining){
    const lost=waterPreview(s,undefined,undefined,s.deadline-s.time).lost
    if(lost)lossAt=s.time+lost
  }
  const alternate=estimate(proposed,s)
  let guidedTrack
  // Preserve the manual preview and its chart track. Auto raises the speed
  // order on engagement, so restoring the original speed is a separate order.
  if(!statement&&s.battle.guided&&canGuideReturn(proposed)&&
    alternate.entry==='No entry'&&!alternate.schedule.unknown){
    const boat=structuredClone(proposed)
    guideReturn(boat,order)
    const route=projectHold(boat,alternate.schedule)
    const booking=bookingOutcome(boat,route.visits,alternate.schedule)
    const diversion=bookingOutcome(s,route.visits,alternate.schedule,true)
    // Only plot the optional turn when its finish is public and achievable.
    if(route.finish&&!(lossAt<=route.finish))guidedTrack=route.projection
    alternate.guided={speed:boat.targetSpeed,finish:route.finish,bookedFinish:booking?.finish,diversion}
  }
  return {statement,deadline:s.deadline,lossAt,crew,goal:proposed.goal,current,alternate,guidedTrack,speed:proposed.targetSpeed,heading:Math.round(proposed.targetHeading)%360,limit:speedLimit(proposed)}
}

function crewTable(s,crew){
  if(!crew.length)return ''
  const span=Math.min(s.deadline-s.time,60)
  const repair=!s.repairs?'No kits.':span<60?'Repair exceeds limit.':
    manualOrders(s)?'Repair uses 1 kit. Engines stay stopped until you set speed.':
    'Repair uses 1 kit. '+(s.targetSpeed?'Assumes you reset '+s.targetSpeed+' kn at '+clock(s.time+60)+'.':'Speed stays at zero.')
  const rows=crew.map(({label,water,lossAt,entry,finish,unknown})=>{
    if(manualOrders(s)&&!unlocked(s.battle))finish=undefined
    const fails=lossAt!==undefined&&(!finish||lossAt<=finish)
    const cells=fails?'<td colspan="2" class="late">Loss '+clock(lossAt)+'</td>':
      '<td>'+(entry==='No entry'?'—':entry==='On station'?'Inside':entry)+'</td><td>'+(finish?clock(finish):unknown?'?':'—')+'</td>'
    const level=water?.replace('<','&lt;')??(fails?'—':'Loss '+clock(lossAt))
    return '<tr><th scope="row">'+label+'</th><td>'+level+'</td>'+cells+'</tr>'
  })
  return `<figure id="crewOutlook"><table aria-label="Current course estimates only">
    <thead><tr><th>Preview</th><th>Water +${span}s</th><th>Entry</th><th>Hold end</th></tr></thead>
    <tbody>${rows.join('')}</tbody></table>
    ${s.battle.career?.war?'Times elapsed. Pumps control flooding while running. ':''}Pump cap ${pumpLimit} kn. <b>${repair}</b></figure>`
}

// Test the normal offer rules with only the observed arrival removed.
// This also retires the explanation at the scheduled booking cutoff.
function earlyBookingClose(s){
  const b=s.battle,g=b.convoy
  if(!b.career||b.career.legacy||!g?.arrivedAt||g.arrivedAt>s.time)return ''
  const otherwise=exitOffer({...s,battle:{...b,convoy:{...g,arrivedAt:undefined}}})
  return otherwise?'Booking closed · Fjord arrived '+patrolUTC(s,g.arrivedAt)+' UTC':''
}

// Choosing a route can resume the clock without answering the crew.
function routeWarning(s){
  const patch=patchOffer(s)
  if(patch)return 'Breach · '+Math.min(patch.left,s.deadline-s.time)+' s to decide. Exit orders leave the repair pending.'
  const {call,incoming,escort}=crewCalls(s)
  if(!call?.[2])return ''
  if(call===incoming)return 'Incoming torpedo · '+evadeTimeLeft(s)+' s left. Exit orders do not trigger Evade.'
  if(call===escort)return call[0]+'. Exit orders do not trigger Break off.'
  return ''
}

export function passageMarkup(s,{statement,deadline,current,alternate,guidedTrack,speed,heading,limit,lossAt,crew},{paused=true,seeking=false,rate=1,reset,fromBrief=false}={}){
  if(statement)s={...s,deadline}
  // Before the radio notice the journal bound is not a public deadline.
  const career=s.battle.career
  const provisional=career&&!career.ferry&&!career.legacy&&!statement
  const war=career?.war
  const danger=war&&routeWarning(s)
  const hunt=war&&s.battle.flight?.phase==='hunt'
  const pursuit=hunt&&(s.battle.flight.withdrawn
    ? 'Helicopter still hunting. Hold fire until port, whichever exit you select.'
    : 'Helicopter hunt · Switching exits keeps you on patrol under pursuit. Only Break off stops new attacks by Sable until port.')
  const horizon=war?' · '+patrolRemaining(s):provisional?' · Current conditions':statement?'<br>'+statement+'<br>Forecast through '+clock(s.deadline)+' elapsed':' → Limit '+clock(s.deadline)
  const cutoff=war?' before the deadline':provisional?'':statement?' before the statement':' by '+clock(s.deadline)
  const exits=manualOrders(s)
  const pending=!unlocked(s.battle)
  const offer=exitOffer(s)
  const neither=offer&&exits&&!s.battle.guided&&current.entry==='No entry'&&alternate.entry==='No entry'
  const showHolds=s.battle.duty?.handedAt||current.required!==alternate.required
  const entryDelta=alternate.eta-current.eta
  const finishDelta=alternate.finish-current.finish
  const compareEntry=Number.isFinite(entryDelta)&&!inside(s)&&alternate.entry!=='On station'
  const compareEnd=unlocked(s.battle)&&Number.isFinite(finishDelta)&&
    !current.schedule.unknown&&!alternate.schedule.unknown&&
    !(lossAt<=Math.max(current.finish,alternate.finish))
  function delta(difference){
    const duration=Math.abs(difference)
    if(!duration)return 'Same time'
    return (duration>=60?Math.floor(duration/60)+' min ':'')+duration%60+' s '+(difference>0?'later':'earlier')
  }
  const comparison=compareEnd||(!unlocked(s.battle)&&compareEntry)?`<div class="arrivalDelta">
    ${compareEnd?'<div>Finish if switched <b>'+delta(finishDelta)+'</b></div>':''}
    ${compareEntry?'<div>Entry if switched <span>'+delta(entryDelta)+'</span></div>':''}
  </div>`:''
  function afterTransfer(route){
    const {minLate,finish}=route.revised
    if(minLate)return '≥'+minLate+' s late'
    if(route.schedule.unknown)return 'uncertain'
    if(pending)return 'wait applies after the assignment'
    return finish?'ends '+stamp(finish):'no full hold'
  }
  // The journal ceiling isn't a useful time scale. Use the same span for
  // both exits and leave open-ended traffic striped to the right edge.
  const booked=provisional&&offer&&!pending&&current.bookedFinish&&!(lossAt<=current.bookedFinish)
  let spanSeconds=Math.max(1,s.deadline-s.time)
  if(provisional){
    let end=s.time+600
    for(const route of [current,alternate]){
      if(!pending&&route.finish)end=Math.max(end,route.finish)
      for(const w of route.schedule.windows)end=Math.max(end,w.end>s.deadline?w.start:w.end)
    }
    if(booked)end=Math.max(end,current.bookedFinish)
    spanSeconds=Math.ceil((end-s.time)/300)*300
  }
  const useUTC=war||provisional
  const stamp=t=>useUTC?patrolUTC(s,t)+' UTC':clock(t)
  function timing({schedule,lane,required,entry,eta,finish,bookedFinish,lostHold,guided,late,noWindow}){
    const {windows,unknown,delay}=schedule
    const pct=time=>100*Math.max(0,Math.min(1,(time-s.time)/spanSeconds))
    const bars=windows.map(w=>'<i style="left:'+pct(w.start)+'%;width:'+(pct(w.end)-pct(w.start))+'%"></i>').join('')
    const pin=!pending&&finish?'<b style="left:'+pct(finish)+'%"></b>':''
    const option=booked&&bookedFinish?'<span class="bookedPin" style="left:'+pct(bookedFinish)+'%"></span>':''
    const scale=provisional?'<span class="exitScale"><span>Now</span><span>+'+spanSeconds/60+' min</span></span>':''
    const track='<span class="holdTrack" aria-hidden="true">'+bars+pin+option+'</span>'+scale
    const convoy=windows.filter(w=>w.source==='Convoy')
    const notes=convoy.map(w=>'Convoy est. '+(w.start===s.time?'now':useUTC?patrolUTC(s,w.start):clock(w.start))+
      (w.end>s.deadline&&provisional?' · end unknown':'–'+(w.end>s.deadline?'limit':stamp(w.end))))
    // Every scheduled stripe needs a readable time, including the second
    // interval when the live strip already reports an earlier closure.
    const posted=windows.filter(w=>w.source!=='Convoy').sort((a,b)=>a.start-b.start)
    for(const w of posted){
      if(w.campaign){
        notes.push(w.source+' · '+utc(w.start)+'–'+utc(w.end)+' UTC · Holds reset'+(lostHold&&!(lossAt<=w.start)?' · '+lostHold+' s lost':''))
        continue
      }
      const span=useUTC?patrolTraffic(s)(w.start,w.end):clock(w.start)+'–'+clock(w.end)
      if(!lane.text.includes(span)||posted.length>1&&lane.text.includes('Tern + transit'))
        notes.push(w.source+' · '+span)
    }
    if(delay)notes.unshift(delay.name+' may yield at '+stamp(delay.start))
    if(schedule.convoyUnknown)notes.push('Convoy timing uncertain')
    if(eta&&entry!=='On station'){
      const arrival=s.time+eta
      if(convoy.some(w=>arrival>=w.start&&arrival<w.end))notes.push('Convoy at entry')
      else if(convoy.some(w=>w.start>arrival&&w.start<arrival+required))notes.push('Convoy during hold')
    }
    if(noWindow){
      if(!late&&entry!=='No entry')notes.push(statement?'No full hold before the statement':'No full hold on this course')
    }else if(!unknown){
      if(s.battle.civilianCrossing&&schedule.outer&&!convoy.length)notes.push('Convoy forecast · stays outside')
      if(lossAt<=finish)notes.push('◆ Hold after hull loss · '+clock(finish))
      else if(!pending){
        const margin=s.deadline-finish
        if(useUTC)notes.push('◆ Estimated finish '+patrolUTC(s,finish)+' UTC')
        else if(margin>=0&&margin<60)notes.push('◆ Hold ends '+clock(finish)+' · '+(margin?margin+' s spare':'at limit'))
        else notes.push('◆ Possible finish '+clock(finish)+(posted.some(w=>w.campaign)?' · '+patrolUTC(s,finish)+' UTC':''))
      }
    }
    if(booked&&bookedFinish){
      const change=finish&&!(lossAt<=finish)?' · '+delta(bookedFinish-finish):''
      notes.push('● If booked '+patrolUTC(s,bookedFinish)+' UTC'+change)
    }
    if(guided?.finish&&!(lossAt<=guided.finish)){
      notes.push('Auto '+guided.speed+' kn · Est. finish '+stamp(guided.finish))
      if(offer&&guided.bookedFinish&&!(lossAt<=guided.bookedFinish))
        notes.push('If '+lane.title.replace(' exit','')+' booked · 90 s · '+stamp(guided.bookedFinish))
      const diversion=guided.diversion
      if(offer&&diversion&&!(lossAt<=diversion.finish))
        notes.push('Book '+current.lane.title.replace(' exit','')+' → '+lane.title.replace(' exit','')+' · '+diversion.hold+' s · '+stamp(diversion.finish))
    }
    return (offer&&!bars&&!pin&&!option?'':track)+notes.map(line=>'<p class="'+(line==='Convoy at entry'||line==='Convoy during hold'||line.startsWith('◆ Hold after')?'late':'holdNote')+'">'+line+'</p>').join('')
  }
  const row=(route,label)=>{
    const {lane,entry,late,conflict,hold}=route
    const revisedTone=route.revised?.finish?'holdNote':route.revised?.minLate||!route.schedule.unknown?'late':''
    const miss=unlocked(s.battle)&&!route.revised&&route.minLate>0?
      'Hold at least '+route.minLate+' s late':'Too late for a full hold'
    const compact=offer&&!crew.length
    return `<section${compact?' class="compactExit"':''}>
    ${compact?'':'<div>'+label+(showHolds&&!offer?' · Hold '+route.required+' s':'')+(route===current&&crew.length?'<button data-act="reviewCrew" aria-keyshortcuts="D">Review crew · D</button>':'')+'</div>'}
    <strong>${lane.title}<b>${entry==='On station'?'Inside':entry==='No entry'?(exits?exitDistance(route.distance):'No ETA'):'ETA '+(useUTC?stamp(s.time+route.eta):entry)}</b></strong>
    <p class="${lane.closed?'late':''}">${lane.text==='Open'?'Traffic clear now':lane.text.replace(' · no convoy',' · no convoy now')}</p>
    ${lane.detail?'<p>'+lane.detail+'</p>':''}
    ${entry==='On station'?'<p>'+hold+'</p>':''}
    ${conflict?'<p class="late">'+conflict+'</p>':''}
    ${!neither&&entry==='No entry'?'<p class="late">No entry'+cutoff+(route===current||exits&&!s.battle.guided?' on current orders.':held&&!exits?' at the proposed speed.':career&&exits?' if switched without steering.':' if switched.')+'</p>':''}
    ${late?'<p class="late">'+miss+'</p>':''}
    ${timing(route)}
    ${route.revised&&!neither?'<p class="'+revisedTone+'">'+(s.battle.convoy?.priority?'If Fjord arrives solo':'After transfer')+' · '+route.revised.hold+' s'+' · '+afterTransfer(route)+'</p>':''}
    ${route===current?crewTable(s,crew):''}
  </section>`
  }
  const reservation=pilotReservation(s.battle)
  const outcome=earlyBookingClose(s)||pilotOutcome(s.battle)
  const held=s.battle.plan.seconds
  const remaining=s.goal.hold-held
  const resetBy=current.schedule.windows.find(w=>w.campaign&&s.time<w.start&&w.start<=s.time+remaining)
  const stay=resetBy?' '+resetBy.source+' closes the exit in '+(resetBy.start-s.time)+' s. Stay inside to restart automatically when clear.':
    statement&&remaining>s.deadline-s.time?'':' '+remaining+' s left if you stay inside while open.'
  const warning=held?'<p class="holdCost">Switching resets '+held+' s held.'+stay+'</p>':''
  const cap=limit.max<Math.max(s.targetSpeed,speed)?'<br><b class="late">'+limit.cause+' max '+limit.max+' kn</b>':''
  const command=held?'Auto helm · '+String(heading).padStart(3,'0')+'° · Order '+speed+' kn':'Switching sets Auto helm to '+speed+'&nbsp;kn'
  // Selecting another exit cancels Next event. Keeping or booking does not.
  const auto=canGuideReturn(s)
  const resume=fromBrief
    ? 'Keep or Esc · Battle orders, paused<br>Other choices '+(paused?'stay paused':'resume '+(seeking?'patrol':rate+'×'))
    : career&&exits
    ? !paused&&seeking
      ? `Select ${alternate.lane.title}${auto?' or Auto':''} resumes 1×<br>${offer?'Keep, Book':'Keep'} or Esc resumes Next event at ${rate}×`
      : `All choices ${paused?'stay paused':'resume '+rate+'×'} · Esc keeps ${current.lane.title}`
    : paused?'Esc keeps paused':seeking?'Esc resumes Next event':'Esc resumes '+rate+'×'
  const keep=`<button data-act="close">Keep ${exits?current.lane.title:'course'}</button>`
  const change=guidedTrack
    ? `<button data-act="confirmPassage">Select ${alternate.lane.title.replace(' exit','')}<br>Manual helm</button>`
    : `<button data-act="confirmPassage">${exits?'Select':'Switch to'} ${alternate.lane.title}</button>`
  return `<section id="passageReview">
    <div class="routeReadings" role="region" aria-label="Exit forecasts">
    <header>${reviewTime(s,provisional)}${horizon}${held&&!s.battle.career?' · mm:ss':''}${cap}</header>
    ${danger?'<p class="late routeDanger">'+danger+'</p>':''}
    ${hunt?'<p class="holdNote">'+pursuit+(incompleteAssignment(s.battle)?' Returning now leaves the assignment incomplete.':'')+'</p>':''}
    ${reset?`<p class="holdCost">${clock(reset.time)} · ${reset.gate} · ${reset.seconds} s lost<br>${reset.detail}. ${reset.route||s.goal.name!==reset.gate?'':'Stay inside for '+s.goal.hold+' uninterrupted seconds once clear.'}</p>`:''}
    ${lossAt?'<p class="late">Flooding · loss at '+clock(lossAt)+(war?' elapsed':'')+' on current orders.</p>':''}
    ${outcome?'<p class="holdNote">'+outcome+'</p>':''}
    ${offer?portTerms(s):''}
    ${neither?'<p class="late">Current orders reach neither exit'+cutoff+'.</p>':''}
    ${row(current,s.battle.guided?'Current course':'Manual course')}
    ${row(alternate,exits?'Other exit':'Proposed course')}
    ${neither&&current.revised?'<p>Unbooked waits swap if Fjord arrives alone before your wait begins.</p>':''}
    ${comparison}
    ${warning}
    ${offer&&alternate.guided&&!pending?`<p>Stay inside. Stripes mark traffic.</p>
    <p>Select ${alternate.lane.title.replace(' exit','')}, then Q for Auto or booking.</p>`:offer?`<p>Stripes mark traffic. ${pending?(s.battle.patrol204?'After completion or expiry, ':'After the objective, '):''}${pending?'stay':'Stay'} inside for the listed wait.</p>
    <p>Switching keeps helm orders${s.battle.guided?' and releases Auto helm':''}${s.battle.waypoint?' (W1 cleared)':''}.</p>`:exits?`<p>Selecting an exit keeps your heading, speed and depth orders${s.battle.guided?' and releases Auto helm':''}${s.battle.waypoint?' (W1 cleared)':''}.</p>
    <p>${unlocked(s.battle)?'Stay':s.battle.patrol204?'After completion or expiry, stay':'After the objective, stay'} inside the selected exit for ${showHolds?'the time shown':s.goal.hold+' s'}. ${current.revised&&s.battle.duty?'Fjord must arrive alone by '+clock(s.battle.convoy.pilotAt)+' to swap holds.':'Stripes mark traffic.'}</p>`:`<p>${command}${s.battle.waypoint?' · clears W1':''}.</p>
    <p>${unlocked(s.battle)?'':'Finish the objective first. '}${showHolds?'Stay inside for the time shown.':'Stay inside for '+s.goal.hold+'&nbsp;s.'} ${reservation?reservation+' even if you switch.':current.revised?(s.battle.ocean112&&s.battle.duty?'Fjord must arrive alone by '+clock(s.battle.convoy.pilotAt)+' to swap holds.':'Fjord’s solo arrival will swap holds unless yours has started.'):'Stripes show traffic. No new damage or delays assumed.'}</p>`}
    </div>
    <footer class="${alternate.noWindow?'miss':''}">
      ${s.battle.exitBooking?portTerms(s):''}<small>${resume}</small>
      ${offer?keep+change+bookingButton(s):change+keep}
      ${auto?`<button data-act="guideReturn" style="grid-column:1/-1">Auto to ${current.lane.title} · ${s.targetSpeed} kn</button>`:''}</footer>
  </section>`
}

export function reviewTime(s,provisional=false){
  if(s.battle.career?.war)return 'Paused · '+campaignStamp(s)+'<br>Elapsed '+clock(s.time)
  return s.battle.career?'Paused · '+campaignStamp(s)+(provisional?'<br>Elapsed ':'<br>Elapsed mm:ss · ')+clock(s.time):'Paused '+clock(s.time)
}

export function portTerms(s){
  const offer=exitOffer(s),b=s.battle
  if(b.exitBooking)return `<div class="portTerms">${pilotReservation(b)} at ${b.career?patrolUTC(s,b.exitBooking.time)+' UTC':clock(b.exitBooking.time)}. Both holds fixed.</div>`
  if(!offer)return ''
  const row=key=>{
    const lane=b.traffic[key],selected=key===offer.lane
    return `<tr${selected?' class="selectedWait"':''}><th scope="row">${lane.name.replace(' exit','')}${selected?' · selected':''}</th><td>${lane.hold} s</td><td>${selected?90:210} s</td></tr>`
  }
  const terms=b.career&&!s.repairing
    ? 'Booking fixes both waits. '+(b.guided?'Auto stays on.':'Helm stays manual.')+' You can switch, but only book once.'
    : 'Both waits become fixed. Arrival may vary.'+(s.repairing?' Switch exits after repair.':' You can switch exits.')
  return `<div class="portTerms" id="bookingTerms">
    <table class="waitComparison" aria-label="Required time inside each exit">
      <thead><tr><th scope="col">Exit</th><th scope="col">Now</th><th scope="col">If you book ${offer.lane==='main'?'East':'West'}</th></tr></thead>
      <tbody>${row('main')}${row('alternate')}</tbody>
    </table>
    <span>Book before ${b.career?patrolUTC(s,offer.until,true)+' UTC':clock(offer.until)} or Fjord’s arrival, whichever comes first.</span>
    <span>${terms}</span>
  </div>`
}

export function bookingButton(s){
  return exitOffer(s)?`<button data-act="bookExit" aria-describedby="bookingTerms">Book ${s.goal.name} · 90 s</button>`:''
}
