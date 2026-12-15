import {pilotReservation} from './convoy-impact.js'
import {unlocked} from './withdrawal.js'
import {speedLimit} from './speed-limit.js'
import {order} from './sim.js'
import {waterPreview} from './damage-sheet.js'
import {clock} from './operations.js'
import {inside} from './battle.js'
import {laneReadout,holdStatus} from './watch-line.js'
import {passageWindows,projectHold} from './passage-window.js'
import {transitConflict} from './traffic.js'
import {condition,pumpLimit} from './integrity.js'

function estimate(s,live,schedule=passageWindows(s),restartSpeed){
  const {projection,finish,noWindow,eta}=projectHold(s,schedule,restartSpeed)
  const {traffic,convoy}=s.battle
  let revised
  if(s.battle.ocean111&&!s.battle.cargo?.reservedLane&&!s.battle.missedPilot&&convoy.splitAt&&!convoy.arrivedAt&&traffic.main.hold!==traffic.alternate.hold&&!s.battle.plan.seconds){
    const hold=traffic.diverted?traffic.main.hold:traffic.alternate.hold
    const changed={...s,goal:{...s.goal,hold}}
    // Even an unknown crossing cannot make Sable arrive sooner. Each hold
    // credits the entry tick, and a transfer requires zero accrued credit.
    const minLate=eta?Math.max(0,s.time+eta+hold-1-s.deadline):0
    revised={hold,minLate,finish:projectHold(changed,schedule,restartSpeed).finish}
  }
  const arrived=inside(s)
  const lane=laneReadout(live,s.battle.traffic.diverted?'alternate':'main')
  const conflict=transitConflict(s,eta)
  const remaining=s.goal.hold-s.battle.plan.seconds
  const minLate=eta?s.time+eta+remaining-1-s.deadline:0
  const late=!!eta&&(minLate>0||
    !!conflict&&s.battle.traffic.opens+s.goal.hold-1>s.deadline)
  return {minLate,revised,required:s.goal.hold,projection,lane,eta,late,conflict,schedule,finish,noWindow,hold:holdStatus(s,lane),entry:arrived?'On station':eta?clock(s.time+eta):'No entry'}
}

export function needsPassageReview(s){
  return !!s?.battle?.civilianCrossing||!!(s?.single&&s.battle?.traffic&&s.battle.plan.seconds>0)
}

export function comparePassages(s){
  if(!needsPassageReview(s)||s.result||s.repairing)return
  const proposed=structuredClone(s)
  if(!order(proposed,s.battle.reports166?'selectExit':'divert'))return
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
      if(repair.repairing)preview(repair,'Repair',estimate(repair,s,current.schedule,s.targetSpeed))
    }
  }else if(s.battle.patch?.remaining){
    const lost=waterPreview(s,undefined,undefined,s.deadline-s.time).lost
    if(lost)lossAt=s.time+lost
  }
  // Divert changes the passage AND engages Auto. Price the helm change
  // separately so the captain can compare both passages on equal terms.
  let auto
  const b=s.battle
  if(!b.reports166&&s.single&&b.ocean112&&b.duty?.mode==='sealed'&&b.secured&&!b.guided&&!inside(s)){
    const guided=structuredClone(s)
    order(guided,'guide')
    auto={...estimate(guided,s,current.schedule),speed:guided.targetSpeed,max:speedLimit(guided).max}
  }
  return {auto,lossAt,crew,goal:proposed.goal,current,alternate:estimate(proposed,s),speed:proposed.targetSpeed,heading:Math.round(proposed.targetHeading)%360,limit:speedLimit(proposed)}
}

function crewTable(s,crew){
  if(!crew.length)return ''
  const span=Math.min(s.deadline-s.time,60)
  const repair=!s.repairs?'No kits.':span<60?'Repair exceeds limit.':
    'Repair uses 1 kit. '+(s.targetSpeed?'Assumes you reset '+s.targetSpeed+' kn at '+clock(s.time+60)+'.':'Speed stays at zero.')
  const rows=crew.map(({label,water,lossAt,entry,finish,unknown})=>{
    if(s.battle.reports166&&!unlocked(s.battle))finish=undefined
    const fails=lossAt!==undefined&&(!finish||lossAt<=finish)
    const cells=fails?'<td colspan="2" class="late">Loss '+clock(lossAt)+'</td>':
      '<td>'+(entry==='No entry'?'—':entry==='On station'?'Inside':entry)+'</td><td>'+(finish?clock(finish):unknown?'?':'—')+'</td>'
    const level=water?.replace('<','&lt;')??(fails?'—':'Loss '+clock(lossAt))
    return '<tr><th scope="row">'+label+'</th><td>'+level+'</td>'+cells+'</tr>'
  })
  return `<figure id="crewOutlook"><table aria-label="Current course estimates only">
    <thead><tr><th>Preview</th><th>Water +${span}s</th><th>Entry</th><th>Hold end</th></tr></thead>
    <tbody>${rows.join('')}</tbody></table>
    Pump cap ${pumpLimit} kn. <b>${repair}</b></figure>`
}

export function passageMarkup(s,{current,alternate,auto,speed,heading,limit,lossAt,crew},{paused=true,seeking=false,rate=1,reset}={}){
  const exits=s.battle.reports166
  const pending=!unlocked(s.battle)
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
    return finish?'ends '+clock(finish):'no full hold'
  }
  function autoOption(){
    if(!auto)return ''
    const lane=auto.lane.title
    const hazard=auto.projection.warning
    const finish=auto.finish
    const outlook=hazard&&(!finish||s.time+hazard.t<=finish)?'Check depth':
      !auto.eta?'No entry':auto.noWindow?'No full hold':!finish?'Traffic uncertain':
      lossAt<=finish?'Hull loss first':'Hold ends '+clock(finish)
    const transfer=auto.revised
    const revised=transfer&&auto.eta?'If transferred · '+(transfer.minLate?'no full hold · ':'')+afterTransfer(auto):''
    const notes=[auto.speed>auto.max?auto.max+' kn limit':'',s.battle.waypoint?'Clears W1':'',revised].filter(Boolean)
    return `<aside class="autoRoute">
      <button data-act="autoPassage">Auto to ${lane} · ${auto.speed} kn</button>
      <span>If ordered · ${outlook}</span>
      ${notes.length?'<small>'+notes.join(' · ')+'</small>':''}
    </aside>`
  }
  function timing({schedule,lane,required,entry,eta,finish,late,noWindow}){
    const {windows,unknown,delay}=schedule
    const pct=time=>100*Math.max(0,Math.min(1,(time-s.time)/Math.max(1,s.deadline-s.time)))
    const bars=windows.map(w=>'<i style="left:'+pct(w.start)+'%;width:'+(pct(w.end)-pct(w.start))+'%"></i>').join('')
    const pin=!pending&&finish?'<b style="left:'+pct(finish)+'%"></b>':''
    const track='<span class="holdTrack" aria-hidden="true">'+bars+pin+'</span>'
    const convoy=windows.filter(w=>w.source==='Convoy')
    const notes=convoy.map(w=>'Convoy est. '+(w.start===s.time?'now':clock(w.start))+'–'+(w.end>s.deadline?'limit':clock(w.end)))
    // Every scheduled stripe needs a readable time, including the second
    // interval when the live strip already reports an earlier closure.
    const posted=windows.filter(w=>w.source!=='Convoy').sort((a,b)=>a.start-b.start)
    for(const w of posted){
      const span=clock(w.start)+'–'+clock(w.end)
      if(!lane.text.includes(span)||posted.length>1&&lane.text.includes('Tern + transit'))
        notes.push(w.source+' · '+span)
    }
    if(delay)notes.unshift(delay.name+' may yield at '+clock(delay.start))
    if(unknown)notes.push('Convoy timing uncertain')
    if(eta&&entry!=='On station'){
      const arrival=s.time+eta
      if(convoy.some(w=>arrival>=w.start&&arrival<w.end))notes.push('Convoy at entry')
      else if(convoy.some(w=>w.start>arrival&&w.start<arrival+required))notes.push('Convoy during hold')
    }
    if(noWindow){
      if(!late&&entry!=='No entry')notes.push('No full hold on this course')
    }else if(!unknown){
      if(s.battle.civilianCrossing&&schedule.outer&&!convoy.length)notes.push('Convoy forecast · stays outside')
      if(lossAt<=finish)notes.push('◆ Hold after hull loss · '+clock(finish))
      else if(!pending){
        const margin=s.deadline-finish
        if(margin>=0&&margin<60)notes.push('◆ Hold ends '+clock(finish)+' · '+(margin?margin+' s spare':'at limit'))
        else notes.push('◆ Possible finish '+clock(finish))
      }
    }
    return track+notes.map(line=>'<p class="'+(line==='Convoy at entry'||line==='Convoy during hold'||line.startsWith('◆ Hold after')?'late':'holdNote')+'">'+line+'</p>').join('')
  }
  const row=(route,label)=>{
    const {lane,entry,late,conflict,hold}=route
    const revisedTone=route.revised?.finish?'holdNote':route.revised?.minLate||!route.schedule.unknown?'late':''
    const miss=unlocked(s.battle)&&!route.revised&&route.minLate>0?
      'Hold at least '+route.minLate+' s late':'Too late for a full hold'
    return `<section>
    <div>${label}${showHolds?' · Hold '+route.required+' s':''}${route===current&&crew.length?'<button data-act="reviewCrew" aria-keyshortcuts="D">Review crew · D</button>':''}</div>
    <strong>${lane.title}<b>${entry==='On station'?'Inside':entry==='No entry'?'No ETA':'ETA '+entry}</b></strong>
    <p class="${lane.closed?'late':''}">${lane.text==='Open'?'Traffic clear now':lane.text.replace(' · no convoy',' · no convoy now')}</p>
    ${lane.detail?'<p>'+lane.detail+'</p>':''}
    ${entry==='On station'?'<p>'+hold+'</p>':''}
    ${conflict?'<p class="late">'+conflict+'</p>':''}
    ${entry==='No entry'?'<p class="late">No entry by '+clock(s.deadline)+(route===current||exits&&!s.battle.guided?' on current orders.':held?' at the proposed speed.':' if switched.')+'</p>':''}
    ${late?'<p class="late">'+miss+'</p>':''}
    ${timing(route)}
    ${route.revised?'<p class="'+revisedTone+'">After transfer · '+route.revised.hold+' s · '+afterTransfer(route)+'</p>':''}
    ${route===current?autoOption()+crewTable(s,crew):''}
  </section>`
  }
  const reservation=pilotReservation(s.battle)
  const held=s.battle.plan.seconds
  const warning=held?'<p class="holdCost">Switching resets '+held+' s held. '+(s.goal.hold-held)+' s left if you stay inside while open.</p>':''
  const cap=limit.max<Math.max(s.targetSpeed,speed)?'<br><b class="late">'+limit.cause+' max '+limit.max+' kn</b>':''
  const command=held?'Auto helm · '+String(heading).padStart(3,'0')+'° · Order '+speed+' kn':'Switching sets Auto helm to '+speed+'&nbsp;kn'
  const resume=paused?'Esc keeps paused':seeking?'Esc resumes Next event':'Esc resumes '+rate+'×'
  return `<section id="passageReview">
    <header>Paused ${clock(s.time)} → Limit ${clock(s.deadline)}${held?' · mm:ss':''}${cap}</header>
    ${reset?`<p class="holdCost">${clock(reset.time)} · ${reset.gate} · ${reset.seconds} s lost<br>${reset.detail}. ${reset.route||s.goal.name!==reset.gate?'':'Stay inside for '+s.goal.hold+' uninterrupted seconds once clear.'}</p>`:''}
    ${lossAt?'<p class="late">Flooding · loss at '+clock(lossAt)+' on current orders.</p>':''}
    ${row(current,s.battle.guided?'Current course':'Manual course')}
    ${row(alternate,exits?'Other exit':'Proposed course')}
    ${comparison}
    ${warning}
    ${exits?`<p>Selecting an exit keeps your heading, speed and depth orders${s.battle.waypoint?' and clears W1':''}.</p>
    <p>${unlocked(s.battle)?'Stay':'After the objective, stay'} inside the selected exit for ${s.goal.hold} s. Stripes mark traffic.</p>`:`<p>${command}${s.battle.waypoint?' · clears W1':''}.</p>
    <p>${unlocked(s.battle)?'':'Finish the objective first. '}${showHolds?'Stay inside for the time shown.':'Stay inside for '+s.goal.hold+'&nbsp;s.'} ${reservation?reservation+' even if you switch.':current.revised?(s.battle.ocean112&&s.battle.duty?'Fjord must arrive alone by '+clock(s.battle.convoy.pilotAt)+' to swap holds.':'Fjord’s solo arrival will swap holds unless yours has started.'):'Stripes show traffic. No new damage or delays assumed.'}</p>`}
    <footer class="${alternate.noWindow?'miss':''}"><small>${resume}</small><button data-act="confirmPassage">${exits?'Select':'Switch to'} ${alternate.lane.title}</button><button data-act="close">Keep ${exits?current.lane.title:'course'}</button></footer>
  </section>`
}
