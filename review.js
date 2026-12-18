import {patchOffer,patchWindow,patchOutcome} from './patch.js'
import {watchView} from './watch-view.js'
import {regions} from './regions.js'
import {pilotReservation} from './convoy-impact.js'
import {pilotTimes} from './return-pilot.js'
import {recordCost} from './cargo.js'
import {unlocked} from './withdrawal.js'
import {crewNotes,crewRows,crewOrder} from './crew-history.js'
import {pilotOutlook} from './pilot-outlook.js'
import {dutyEvent,pilotOffer} from './patrol-duty.js'
import {convoyEvent} from './convoy.js'
import {supportState,workrooms} from './support.js'
import {clock,hullPercent,resultSheet} from './operations.js'
import {waterReadout} from './integrity.js'
import {bergenNear,blocked,convoyAtOuter} from './traffic.js'
import {escortAt} from './crossing.js'
import {coursePlot} from './course-plot.js'

export function returnState(s){
  const b=s.battle,g=s.goal
  if(!unlocked(b))return 'Locked'
  if(blocked(s)||escortAt(s,b.traffic.diverted?'alternate':'main'))return 'Closed'
  const gap=Math.ceil(Math.hypot(g.x-s.x,g.y-s.y)-g.radius)
  if(gap>0)return gap+' m outside'
  return b.plan.seconds+'/'+g.hold+' s'
}

function pilotChange({main,alternate}){
  // A transfer swaps the two posted holds. Both directions matter on a diversion.
  return 'Fjord arrived · Pilot moved · East '+alternate.hold+' → '+main.hold+
    ' s · West '+main.hold+' → '+alternate.hold+' s'
}

// Sample after this second's inputs, before the next tick can replace the
// incident. An accepted or declined choice no longer has an open window.
export function closingPatch(s){
  if(!s.single||s.time+1!==s.battle.lastOwn+patchWindow)return
  const key=patchOffer(s)?.key
  if(key&&s.battle.career?.war)return patchOutcome(key,'timed out')
  if(key)return key[0].toUpperCase()+key.slice(1)+' patch window closed'
}

export function recentPatchNotice(s,frames){
  const skip=s.battle.patchSkips?.at(-1)
  if(skip&&skip.incident===s.battle.lastOwn&&s.time-skip.time<6)return skip.line
  return recentPatchExpiry(s,frames)
}

export function recentPatchExpiry(s,frames){
  const time=s.battle.lastOwn+patchWindow
  if(s.time>=time&&s.time<time+6)return frames[time]?.patchExpiry
}

// Copy only own-boat readings and public mission events, once per simulation second.
export function reviewFrame(s,patchExpiry){
  const b=s.battle,m=b.own,g=s.goal
  const water=waterReadout(m,s.repairing,b.pumping)
  const incident=b.lastOwn===s.time&&m.latest
  // Only an active crossing can contribute an escort closure to this frame.
  const view=b.sweep&&!b.sweep.done?watchView(s):s
  const convoy=b.missedPilot?.time===s.time?b.missedPilot.message:b.transfer?.time===s.time?b.transfer.message:convoyEvent(b.convoy,s.time)
  const trip=b.convoy?.shuttle
  // Link only public notices for the same consignment, never a private schedule.
  const announced=trip?.stamp===s.time&&trip.message&&convoy?.includes(trip.message)
  return {time:s.time,speed:s.speed,orderedSpeed:s.targetSpeed,heading:Math.round(s.heading)%360,x:s.x,y:s.y,gx:g.x,gy:g.y,radius:g.radius,alternate:!!b.traffic.diverted,
    routeReset:b.holdResetAt===s.time-1,trafficClosed:!!blocked(s),
    ternClosed:escortAt(view,b.traffic.diverted?'alternate':'main'),
    ...(b.reports166?{alternateExit:b.traffic.alternate.name}:{}),
    gate:g.name,hold:b.plan.seconds,required:g.hold,passage:returnState(b.patrol204?view:s),secure:b.secured||0,
    ...(pilotOffer(s)?{pilotBaseline:[pilotOutlook(s,false),pilotOutlook(s,true)]}:{}),
    ...(b.duty?.boarding?{boarding:b.duty.boarding}:{}),
    ...(b.cargo?.watchAt!=null?{watchAt:b.cargo.watchAt}:{}),
    ...(b.exitBooking?.time===s.time-1||b.cargo?.reservedLane&&b.cargo.watchAt===s.time-1?{booking:pilotReservation(b)+' · '+pilotTimes(b.traffic)}:{}),
    ...(b.cargo?.ferry?{ferry:b.cargo.ferry.state,priority:b.cargo.priority}:{}),
    ...(b.cargo?{cargo:b.cargo.state,cargoAt:b.cargo.at,filedAt:b.cargo.filedAt,supportLeft:b.support.left}:{}),
    ...(b.expiredAt?{expiredAt:b.expiredAt,returned:!!b.returned}:{}),
    ...(b.withdrawnAt!=null?{withdrawnAt:b.withdrawnAt,returned:!!b.returned}:{}),
    ...(b.duty?.handedAt?{handedAt:b.duty.handedAt,returned:!!b.duty.returned}:{}),
    hull:s.hull,hullDamage:b.hullDamage,
    trend:water.trend,water:m.water&&!water.percent?'<1':water.percent,
    ...(b.lastOwn>=0&&m.rooms?{crew:{active:b.support.active,left:b.support.left,progress:b.support.progress.slice(),rooms:m.rooms.slice()}}:{}),
    ...(patchExpiry?{patchExpiry}:{}),
    patch:b.patch?.finished===s.time,repair:s.repairing,completed:b.support.progress.map((v,i)=>v>0&&supportState(s,i).done),
    depth:Math.round(s.depth),orderedDepth:s.targetDepth,
    status:s.hull&&water.trend!=='Lost'?water.summary:'Lost',
    outerTraffic:convoyAtOuter(s)?.name,
    ...(b.civilianCrossing?{bergenNear:bergenNear(s)}:{}),
    ...(b.transfer?.time===s.time?{pilotChange:pilotChange(b.traffic)}:{}),
    convoy,
    ...(announced&&trip.cargoAt===s.time?{shuttleChange:true}:{}),
    ...(announced&&trip.delivered&&trip.alongside===s.time?{shuttleDelivery:trip.cargoAt}:{}),
    ...(b.duty?{dispatch:b.duty.handedAt?'':dutyEvent(s),stationRange:Math.ceil(Math.hypot(s.x-b.duty.x,s.y-b.duty.y))}:{}),
    incident:incident?incident[0].toUpperCase()+incident.slice(1)+' breach':''}
}

// A route order belongs to the sample just before it took effect. All
// other interruptions belong to the first sample with the hold cleared.
export function holdLosses(frames){
  const losses=[]
  for(let i=1;i<frames.length;i++){
    const f=frames[i],prev=frames[i-1]
    if(!prev.hold)continue
    const route=f.routeReset||prev.alternate!==f.alternate
    if(!route&&f.hold>=prev.hold)continue
    const facts=[]
    if(route)facts.push(prev.alternate===f.alternate?'Route changed and restored':'Route changed to '+f.gate)
    else{
      if(f.passage==='Closed'){
        if(f.trafficClosed)facts.push(f.alternate&&f.outerTraffic?f.outerTraffic+' in '+f.gate:'Transit traffic')
        else facts.push(f.alternateExit?f.gate+' closed':'Exit closed')
      }
      const outside=Math.ceil(Math.hypot(f.gx-f.x,f.gy-f.y)-f.radius)
      if(outside>0)facts.push(outside+' m outside circle')
    }
    losses.push({index:route?i-1:i,seconds:prev.hold,gate:prev.gate,route,detail:facts.join(' · ')||'Hold reset'})
  }
  return losses
}

// Commands at the current timestamp follow its saved sample. Include a
// temporary endpoint so a paused diversion is visible before the next tick.
export function recentHoldLoss(s,frames){
  const b=s.battle,last=frames.at(-1)
  if(!last||s.result||!unlocked(b)||b.plan.seconds)return
  const pending=b.holdResetAt===s.time&&last.hold
  let prev=last,now
  if(pending){
    now={...last,routeReset:true,alternate:!!b.traffic.diverted,gate:s.goal.name,hold:0}
  }else{
    // Compressed play and restores may skip every intermediate render.
    let i=frames.length-2
    while(i>=0&&!frames[i].hold)i--
    if(i<0)return
    prev=frames[i]
    now=frames[i+1]
  }
  const loss=holdLosses([prev,now])[0]
  if(!loss)return
  const time=loss.route?prev.time:now.time
  const lane=prev.alternate?'alternate':'main'
  // Keep a closure visible while waiting. A route change or departure
  // from the circle should not displace navigation cues indefinitely.
  if(s.time-time>30&&(loss.route||s.goal.name!==loss.gate||now.passage!=='Closed'||last.passage!=='Closed'))return
  return {time,lane,detail:loss.detail,seconds:loss.seconds,gate:loss.gate,route:loss.route}
}

// Review frames sample the end of each second, including the final tick.
// A closed passage on the other side of the map is not time spent waiting.
export function passageWaits(frames){
  const waits=[]
  for(let i=1;i<frames.length;i++){
    const f=frames[i]
    if(f.passage!=='Closed'||!(Math.hypot(f.x-f.gx,f.y-f.gy)<=f.radius))continue
    const prior=waits.at(-1)
    if(prior?.end===i-1&&prior.gate===f.gate&&f.time===frames[i-1].time+1){
      prior.end=i
      prior.seconds++
    }else waits.push({start:i,end:i,gate:f.gate,seconds:1})
  }
  return waits
}

export function outcomeLine(s,frames){
  const last=frames.at(-1)
  const duty=s.battle.duty
  if(last.expiredAt){
    const missed='Assignment expired at '+clock(last.expiredAt)+'. '
    return missed+(last.returned?'Sable returned via '+last.gate+' at '+clock(last.time)+'.':s.reason)
  }
  if(last.withdrawnAt!=null){
    const choice=(last.watchAt!=null?'Arrival watch':'Kelda assignment')+' abandoned at '+clock(last.withdrawnAt)+'. '
    if(last.returned)return choice+'Sable returned via '+last.gate+' at '+clock(last.time)+' after a '+last.hold+' s hold.'
    if(!s.hull)return choice+s.reason
    return choice+'Return window closed. '+last.gate+' · '+last.passage+'.'
  }
  if(duty?.handedAt){
    const assignment='Watch surrendered at '+clock(duty.handedAt)+'. '
    if(duty.returned)return assignment+'Sable returned via '+last.gate+' at '+clock(last.time)+' after a '+last.hold+' s hold.'
    if(!s.hull)return assignment+s.reason
    return assignment+'Return failed. '+last.gate+' · '+(last.passage==='Closed'?'closed':last.passage)+'.'
  }
  if(s.result==='win')return (last.watchAt!=null?'Kelda’s arrival recorded at '+clock(last.secure)+'. ':last.filedAt?'Diversion filed at '+clock(last.filedAt)+'. ':'Mission complete. ')+'Sable cleared '+last.gate+' after '+last.hold+' consecutive seconds.'
  if(!s.hull){
    if(s.battle.hullFailed)return s.reason
    if(last.incident&&last.water===100&&frames.length>1)return 'A '+last.incident+' overwhelmed Sable. Water was at '+frames.at(-2).water+'% at '+clock(frames.at(-2).time)+'.'+(last.repair?' Repairs had '+last.repair+' s left.':'')
    return s.reason
  }
  if(last.dispatch&&!last.secure)return last.dispatch+' Distance '+last.stationRange+' m.'
  if(!last.secure&&last.watchAt!=null)return 'Arrival watch failed. Kelda did not deliver to East Quay. No withdrawal was ordered.'
  if(!last.secure&&last.cargo==='Delivered')return 'Kelda delivered to East Quay. No withdrawal was ordered.'
  if(!last.secure&&last.cargo==='Diverted')return 'Kelda diverted. No report was filed and Sable did not return.'
  if(s.battle.reports166){
    if(!last.secure)return 'Time ran out before the '+s.battle.rival+' objective was complete. Sable could not exit.'
    if(last.passage==='Closed')return last.gate+' was closed when time ran out.'
    if(last.passage.endsWith('outside'))return 'Sable finished '+last.passage+' the '+last.gate+'.'
    return 'Sable stayed in the '+last.gate+' for '+last.hold+' of the required '+last.required+' seconds.'
  }
  if(!last.secure)return 'The '+s.battle.rival+' objective remained incomplete. Time in the return circle could not count.'
  if(last.passage==='Closed')return last.gate+' was closed when time ran out. A closure resets the hold.'
  if(last.passage.endsWith('outside'))return 'Sable finished '+last.passage+' the return circle.'
  return 'Sable held '+last.gate+' for '+last.hold+' of the required '+last.required+' consecutive seconds.'
}

export function singleTitle(s){
  if(!s.hull)return 'Sable lost'
  if(s.battle.returned||s.battle.duty?.returned)return 'Sable returned'
  if(s.result==='win')return 'Patrol complete'
  return s.battle.duty&&!s.battle.secured&&s.time>=180?'Orders missed':'Time expired'
}

export function reviewMarkup(s,frames,departure='',actions='',hint='',pilotWatch=''){
  const last=frames.at(-1),won=s.result==='win'
  const b=s.battle
  let detail='<div><span>Repair kits left</span><b>'+s.repairs+'</b></div>'
  const baseline=frames.find(f=>f.pilotBaseline)?.pilotBaseline[last.alternate?1:0]
  const estimate=time=>time?clock(time):'Late'
  const comparison=baseline?'<div class="pilotEstimate"><span>03:00 est. · '+(last.alternate?'West':'East')+' · 16&nbsp;kn</span><b>Leave '+estimate(baseline.now)+' · Board '+estimate(baseline.later)+'</b></div>':''
  if(last.cargo)detail='<div><span>Kelda cargo</span><b>'+last.cargo+' · '+clock(last.cargoAt)+'</b></div>'
  const handed=b.duty?.handedAt
  if(b.duty?.boarding==='aboard'){
    detail='<div><span>Pilot aboard · 05:15</span><b>Both holds · 12 s</b></div>'
  }else if(b.duty?.boarding==='cancelled'){
    detail='<div><span>Boarding cancelled</span><b>'+clock(b.duty.boardingEndedAt)+'</b></div>'
  }else if(handed){
    detail='<div><span>Shore pilot on watch</span><b>Both holds · 210 s</b></div>'
  }else if(b.ocean112&&b.duty){
    if(b.transfer){
      const prior=b.traffic[last.alternate?'main':'alternate'].hold
      detail='<div><span>Fjord solo · '+clock(b.transfer.time)+'</span><b>'+last.gate+' · '+prior+' → '+last.required+' s</b></div>'
    }else if(b.missedPilot){
      detail='<div><span>Fjord missed pilot</span><b>'+last.gate+' · Still '+last.required+' s</b></div>'
    }
  }
  const best=frames.reduce((a,f)=>f.alternate===last.alternate&&f.hold>a.hold?f:a,last)
  const assignment=last.expiredAt?'Expired · '+clock(last.expiredAt):last.withdrawnAt!=null?'Abandoned · '+clock(last.withdrawnAt):handed?'Surrendered · '+clock(handed):last.secure?'Complete · '+clock(last.secure):'Incomplete'
  const passage=won||last.returned||b.duty?.returned?'Clear · '+clock(last.time):!unlocked(b)?(b.reports166?'Unavailable':'Locked'):(b.reports166?'Best time inside · ':'Best hold · ')+best.hold+'/'+best.required+' s'
  const objective=last.watchAt!=null?'Arrival watch':b.rival
  const exercise=pilotWatch?'Pilot transfer · '+pilotWatch:'#'+b.c.seed
  const sheet=resultSheet(regions[b.relief164??2].name+' · Sable · '+exercise,[
    ['Time at sea',clock(last.time)],['Hull remaining',hullPercent(s.hull)],
    ['Repair kits left',s.repairs],['Support left',clock(b.support.left)]
  ],[
    [objective,assignment],[last.gate,passage],['Campaign','Unchanged']
  ])
  return `${sheet}
    <div class="resultActions">${actions}</div>
    ${hint?'<p class="nextBrief">'+hint+'</p>':''}
    <details id="singleReview"><summary>Review<span> · Chart, watch log and retry</span>
      <span class="reviewHead">${b.cargo?'Broken convoy':departure} · ${clock(s.time)} of ${clock(s.deadline)}</span>
    </summary>
    <section id="review">
    <div class="reviewGrid">
      <div id="reviewChart"></div>
      <div class="reviewNotes">
        <h3><span id="recordTitle">Mission record</span><button id="toggleRecord" hidden>Crew record</button></h3>
        <section id="reviewMission">
        <div><span>01 &nbsp; ${objective}</span><b>${assignment}</b></div>
        <div><span>02 &nbsp; ${last.gate}</span><b>${passage}</b></div>
        ${detail}${comparison}
        ${pilotWatch?'<div><span>Exercise seed</span><b>#'+b.c.seed+'</b></div>':''}
        </section>
        <section id="reviewCrew" hidden></section>
        <h3>Watch log <button id="waitJump" hidden title="Jump to the longest wait inside a closed exit"></button></h3>
        <div id="reviewLog"></div>
      </div>
    </div>
    <div id="holdLoss" hidden><strong></strong><span></span><button id="holdReplay"></button></div>
    <div id="reviewReadout" aria-live="polite"></div>
    <div class="reviewTransport"><button data-review="previous">‹ Previous event</button>
      <input id="reviewTime" type="range" aria-label="Review elapsed time" min="0" max="${frames.length-1}" value="${frames.length-1}">
      <button data-review="next">Next event ›</button></div>
    <div class="reviewRetry">
      <span id="retryNote" role="status">Select an earlier second to retry paused before orders. Your save stays unchanged.</span>
      <button id="retryMoment" disabled>Retry from log</button>
    </div>
    </section></details>`
}

// Measure log rows only after disclosure. Keep the selected second across visits.
export function setupReview(panel,frames,retry){
  const details=panel.querySelector('#singleReview')
  let stop
  // Native toggle is queued as a later task. Bind before the first paint
  // so a quick key press cannot reach a visible but inactive slider.
  new MutationObserver(()=>{
    if(!details.open)stop?.()
    else stop??=bindReview(panel,frames,retry)
    panel.scrollTop=0
  }).observe(details,{attributeFilter:['open']})
}

const waitDuration=seconds=>seconds<60?seconds+'s':Math.floor(seconds/60)+'m '+String(seconds%60).padStart(2,'0')+'s'

export function bindReview(panel,frames,retry){
  const get=id=>panel.querySelector('#'+id),slider=get('reviewTime')
  const events=[],losses=holdLosses(frames)
  const byIndex=new Map(losses.map(loss=>[loss.index,loss]))
  const largest=losses.reduce((best,l)=>!best||l.seconds>best.seconds?l:best,null)
  let timer,paused=false
  const replay=get('holdReplay')
  function stop(){
    clearInterval(timer)
    timer=undefined
    paused=false
    if(largest)replay.textContent='Replay from '+clock(frames[Math.max(0,largest.index-5)].time)
  }
  function select(index){
    stop()
    draw(index)
  }
  if(largest){
    const bar=get('holdLoss'),end=largest.index
    bar.hidden=false
    bar.querySelector('strong').textContent=clock(frames[end].time)+' · '+largest.seconds+' s of hold lost'
    bar.querySelector('span').textContent=largest.gate+' · '+largest.detail
    stop()
    replay.onclick=()=>{
      if(timer!==undefined){
        stop()
        paused=true
        replay.textContent='Resume'
        return
      }
      if(!paused)draw(Math.max(0,end-5))
      paused=false
      replay.textContent='Pause'
      timer=setInterval(()=>{
        if(!slider.isConnected||!panel.open)return stop()
        draw(+slider.value+1)
        if(+slider.value>=end)stop()
      },1000)
    }
  }
  const waits=passageWaits(frames)
  const starts=new Map(waits.map(w=>[w.start,w]))
  const exits=new Map(waits.map(w=>[w.end+1,w]))
  if(waits.length){
    const longest=waits.reduce((a,b)=>a.seconds>=b.seconds?a:b)
    const jump=get('waitJump')
    jump.hidden=false
    jump.textContent=waits.length===1?'Review '+waitDuration(longest.seconds)+' wait ›':
      'Total wait '+waitDuration(waits.reduce((sum,w)=>sum+w.seconds,0))+' · Longest ›'
    jump.onclick=()=>select(longest.start)
  }
  frames.forEach((f,i)=>{
    const prev=frames[i-1],notes=[]
    if(!i)notes.push('Under way')
    if(f.expiredAt===f.time)notes.push('Assignment expired · Return optional')
    if(f.incident)notes.push(f.incident)
    if(f.hullDamage&&f.hullDamage!==prev?.hullDamage)notes.push(f.hullDamage+' at '+f.depth+' m')
    if(prev?.hull>=50&&f.hull<50&&f.hull>0)notes.push('Hull below 50%')
    if(f.dispatch)notes.push(f.dispatch)
    else if(!f.handedAt&&f.secure===f.time&&i)notes.push('Objective complete')
    // Orders are issued after sampling. Jump to the pre-order frame so
    // retrying the surrender still lets the captain keep the watch.
    const following=frames[i+1]
    if(f.ferry&&f.ferry!==prev?.ferry)notes.push('Aster · '+f.ferry)
    if(f.cargo&&(f.cargo!==prev?.cargo||f.priority!==prev?.priority))notes.push('Kelda cargo · '+f.cargo+(f.cargo==='Waiting'&&f.priority?' for '+f.priority:''))
    if(!f.repair&&following?.repair===59)notes.push('Repair ordered')
    const filing=following?.filedAt===f.time
    const jobs=crewNotes(prev,f,following)
    if(filing&&f.crew?.active>=0)notes.push(...jobs)
    if(following?.watchAt===f.time)notes.push('Arrival watch accepted · Support '+f.supportLeft+' → '+(f.supportLeft-recordCost)+' s')
    if(following?.booking)notes.push(following.booking)
    if(filing)notes.push('Diversion filed · Support '+f.supportLeft+' → '+(f.supportLeft-recordCost)+' s')
    if(following?.withdrawnAt===f.time)notes.push((following.watchAt!=null?'Arrival watch':'Kelda assignment')+' abandoned · Helm unchanged')
    if(following?.handedAt===f.time)notes.push('Watch surrendered to shore pilot · Both holds 210 s')
    if(!f.boarding&&following?.boarding)notes.push('You requested a relief pilot')
    if(f.boarding&&prev?.boarding!==f.boarding&&f.boarding!=='waiting'){
      notes.push(f.boarding==='aboard'?'Pilot aboard · Both holds 12 s':'Boarding cancelled')
    }
    if(!filing||!(f.crew?.active>=0))notes.push(...jobs)
    if(f.convoy)notes.push(f.pilotChange??f.convoy)
    const changed=following&&f.alternate!==following.alternate
    if(changed)notes.push('You chose '+following.gate)
    if(prev)f.completed.forEach((done,j)=>{if(done&&!prev.completed[j])notes.push(workrooms[j]+' complete')})
    const alternate=f.alternateExit||'West exit'
    if(f.outerTraffic&&!prev?.outerTraffic)notes.push(f.outerTraffic+' entering '+alternate)
    if(!f.outerTraffic&&prev?.outerTraffic)notes.push(
      f.alternate&&f.passage==='Closed'&&!f.trafficClosed?
        'Convoy clear · '+(f.ternClosed?'Tern holds '+alternate:alternate+' closed'):
        'Convoy traffic clear of '+alternate)
    const exit=exits.get(i),wait=starts.get(i)
    if(exit){
      const left=exit.gate!==f.gate||Math.hypot(f.x-f.gx,f.y-f.gy)>f.radius
      notes.push(left?'Left '+exit.gate:exit.gate+' reopened')
    }
    if(wait)notes.push('Inside closed '+wait.gate+' · '+waitDuration(wait.seconds))
    if(f.patch)notes.push('Patch complete')
    if(prev?.repair===1&&!f.repair&&f.status!=='Lost')notes.push('Repair complete')
    const loss=byIndex.get(i)
    if(loss)notes.push((changed&&loss.route?'':loss.detail+' · ')+loss.seconds+' s lost')
    if(i===frames.length-1)notes.push(f.status==='Lost'?'Lost':f.returned?'Sable returned':f.handedAt||f.withdrawnAt!=null?'Return failed':f.cargo&&f.secure&&f.hold===f.required?'Mission complete':'End')
    if(notes.length)events.push({index:i,text:notes.join(' · ')})
  })
  const previous=panel.querySelector('[data-review=previous]'),next=panel.querySelector('[data-review=next]')
  const rows=events.map(e=>{
    const row=document.createElement('button')
    row.textContent=clock(frames[e.index].time)+'   '+e.text
    row.onclick=()=>select(e.index)
    return row
  })
  get('reviewLog').replaceChildren(...rows)
  // Leave enough room below the final row to align the first visible
  // entry on a complete line, even if the previous entry wrapped.
  const list=get('reviewLog')
  if(rows.length>1&&list.scrollHeight>list.clientHeight){
    const top=rows.find(row=>row.offsetTop>=list.scrollHeight-list.clientHeight)
    if(top)rows.at(-1).style.marginBottom=(top.offsetTop+list.clientHeight-list.scrollHeight)+'px'
  }
  const toggle=get('toggleRecord'),crew=get('reviewCrew'),mission=get('reviewMission')
  const hasCrew=frames.some(f=>f.crew)
  let showJobs=!frames.at(-1).handedAt&&frames.some(f=>f.crew?.active>=0||f.crew?.progress.some(Boolean))
  function recordAt(f){
    if(!hasCrew)return
    toggle.hidden=false
    toggle.textContent=showJobs?'Mission record':'Crew record'
    mission.hidden=showJobs
    crew.hidden=!showJobs
    get('recordTitle').textContent=showJobs?'Crew · '+clock(f.time)+(f.crew?' · '+f.crew.left+'s left':''):'Mission record'
    if(!showJobs)return
    crew.innerHTML=f.crew?`<table><thead><tr><th>Support</th><th>Flooding</th><th>Spent</th><th>Left</th><th>State</th></tr></thead>
      <tbody>${crewRows(f.crew,f.status==='Lost')}</tbody></table>`:'No incident yet.'
  }
  toggle.onclick=()=>{
    showJobs=!showJobs
    recordAt(frames[+slider.value])
  }
  function draw(i){
    const f=frames[i]
    recordAt(f)
    const after=frames[i+1]
    const beforeOrders=(!f.repair&&after?.repair===59)||after?.watchAt===f.time||after?.filedAt===f.time||after?.withdrawnAt===f.time
    if(retry){
      const button=get('retryMoment')
      button.disabled=i===frames.length-1
      const job=crewOrder(f.crew,frames[i+1]?.crew)
      button.textContent=button.disabled?'Retry from log':beforeOrders?'Retry before orders':frames[i+1]?.handedAt===f.time?'Retry before surrender':job>=0?'Retry before '+workrooms[job]:'Retry from '+clock(f.time)
    }
    slider.value=i
    slider.setAttribute('aria-valuetext',clock(f.time))
    get('reviewChart').innerHTML=coursePlot(frames,i)
    const loss=byIndex.get(i)
    const passage=loss?.route?loss.seconds+' s → 0 s':f.passage==='Locked'?(f.alternateExit?'Objective incomplete':'Hold locked'):f.passage
    const hull=f.hull>0&&f.hull<100?'Hull '+(f.hull<1?'<1':Math.floor(f.hull))+'%':'Hull clear'
    const fields=[(beforeOrders?'Before orders · ':f.cargo||f.withdrawnAt!=null?'Recorded · ':'Selected · ')+clock(f.time),f.depth+' m','Water '+f.water+'%'+(f.trend==='Dry'||f.trend==='Lost'?'':' · '+f.trend),f.status==='All clear'?hull:f.status,f.stationRange!=null&&(!f.secure||f.time<=f.secure)?f.stationRange+' m from start':f.gate+' · '+passage]
    get('reviewReadout').replaceChildren(...fields.map(value=>{
      const field=document.createElement('span')
      field.textContent=value
      return field
    }))
    const current=events.findLastIndex(e=>e.index<=i)
    for(const [n,row] of rows.entries())row.setAttribute('aria-current',events[n].index===i?'time':'false')
    const log=get('reviewLog'),row=rows[current]
    if(row.offsetTop<log.scrollTop||row.offsetTop+row.offsetHeight>log.scrollTop+log.clientHeight)
      log.scrollTop=rows[Math.max(0,current-1)].offsetTop
    previous.disabled=i===0
    next.disabled=i===frames.length-1
  }
  if(retry)get('retryMoment').onclick=()=>{
    stop()
    retry(frames[+slider.value])
  }
  slider.oninput=()=>select(+slider.value)
  previous.onclick=()=>select(events.findLast(e=>e.index<+slider.value).index)
  next.onclick=()=>select(events.find(e=>e.index>+slider.value).index)
  draw(frames.length-1)
  return stop
}
