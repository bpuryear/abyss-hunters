import {forecast,order} from './sim.js'
import {waterPreview} from './damage-sheet.js'
import {clock} from './operations.js'
import {inside} from './battle.js'
import {laneReadout,holdStatus} from './watch-line.js'
import {passageWindows,holdWindow} from './passage-window.js'
import {transitConflict} from './traffic.js'
import {condition,pumpLimit} from './integrity.js'

function estimate(s,live,schedule=passageWindows(s),restartSpeed){
  const visits=new Uint8Array(s.deadline-s.time+1)
  const projection=forecast(s,false,(t,x,y)=>{
    visits[t]=Math.hypot(x-s.goal.x,y-s.goal.y)<=s.goal.radius
  },restartSpeed)
  const possible=holdWindow(s,visits,schedule)
  const finish=schedule.unknown?undefined:possible
  const noWindow=possible===undefined
  const arrived=inside(s)
  // Physical entry can precede W1. The general helm forecast deliberately
  // reports arrival after W1, but passage credit starts inside the circle.
  const first=visits.indexOf(1,1)
  const eta=first<0?undefined:first
  const lane=laneReadout(live,s.battle.traffic.diverted?'alternate':'main')
  const conflict=transitConflict(s,eta)
  const remaining=s.goal.hold-s.battle.plan.seconds
  const late=!!eta&&(s.time+eta+remaining-1>s.deadline||
    !!conflict&&s.battle.traffic.opens+s.goal.hold-1>s.deadline)
  return {projection,lane,eta,late,conflict,schedule,finish,noWindow,hold:holdStatus(s,lane),entry:arrived?'On station':eta?clock(s.time+eta):'No entry'}
}

export function comparePassages(s){
  if(!s?.battle?.civilianCrossing||s.result||s.repairing)return
  const proposed=structuredClone(s)
  if(!order(proposed,'divert'))return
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
  return {lossAt,crew,goal:proposed.goal,current,alternate:estimate(proposed,s),speed:proposed.targetSpeed}
}

function crewTable(s,crew){
  if(!crew.length)return ''
  const span=Math.min(s.deadline-s.time,60)
  const repair=!s.repairs?'No kits.':span<60?'Repair exceeds limit.':
    'Repair uses 1 kit. '+(s.targetSpeed?'Assumes you reset '+s.targetSpeed+' kn at '+clock(s.time+60)+'.':'Speed stays at zero.')
  const rows=crew.map(({label,water,lossAt,entry,finish,unknown})=>{
    const fails=lossAt!==undefined&&(!finish||lossAt<=finish)
    const cells=fails?'<td colspan="2" class="late">Loss '+clock(lossAt)+'</td>':
      '<td>'+(entry==='No entry'?'—':entry==='On station'?'Inside':entry)+'</td><td>'+(finish?clock(finish):unknown?'?':'—')+'</td>'
    const level=water?.replace('<','&lt;')??(fails?'—':'Loss '+clock(lossAt))
    return '<tr><th scope="row">'+label+'</th><td>'+level+'</td>'+cells+'</tr>'
  })
  return `<figure id="crewOutlook"><table aria-label="Current course estimates only">
    <thead><tr><th>Preview</th><th>Water +${span}s</th><th>Entry</th><th>Hold end</th></tr></thead>
    <tbody>${rows.join('')}</tbody></table>
    Pump cap ${pumpLimit} kn. ${repair}</figure>`
}

export function passageMarkup(s,{current,alternate,speed,lossAt,crew}){
  const difference=alternate.eta-current.eta
  const compare=Number.isFinite(difference)&&!inside(s)&&alternate.entry!=='On station'
  const duration=Math.abs(difference)
  const delta=duration?(duration>=60?Math.floor(duration/60)+' min ':'')+duration%60+' s '+(difference>0?'later':'earlier'):'Same entry time'
  function timing({schedule,entry,eta,finish,late,noWindow}){
    const {windows,unknown,delay}=schedule
    const pct=time=>100*Math.max(0,Math.min(1,(time-s.time)/Math.max(1,s.deadline-s.time)))
    const bars=windows.map(w=>'<i style="left:'+pct(w.start)+'%;width:'+(pct(w.end)-pct(w.start))+'%"></i>').join('')
    const pin=finish?'<b style="left:'+pct(finish)+'%"></b>':''
    const track='<span class="holdTrack" aria-hidden="true">'+bars+pin+'</span>'
    const convoy=windows.filter(w=>w.source==='Convoy')
    const notes=convoy.map(w=>'Convoy est. '+(w.start===s.time?'now':clock(w.start))+'–'+(w.end>s.deadline?'limit':clock(w.end)))
    if(delay)notes.unshift(delay.name+' may yield at '+clock(delay.start))
    if(unknown)notes.push('Convoy timing uncertain')
    if(eta&&convoy.some(w=>s.time+eta>=w.start&&s.time+eta<w.end)&&entry!=='On station')
      notes.push('Convoy at entry')
    if(noWindow){
      if(!late&&entry!=='No entry')notes.push('No full hold on this course')
    }else if(!unknown){
      if(schedule.outer&&!convoy.length)notes.push('No convoy crossing expected')
      notes.push((lossAt<=finish?'◆ Hold after hull loss · ':'◆ Possible finish ')+clock(finish))
    }
    return track+notes.map(line=>'<p class="'+(line==='Convoy at entry'||line.startsWith('◆ Hold after')?'late':'holdNote')+'">'+line+'</p>').join('')
  }
  const row=(route,label)=>{
    const {lane,entry,late,conflict,hold}=route
    return `<section>
    <div>${label}${route===current&&crew.length?'<button data-act="reviewCrew" aria-keyshortcuts="D">Review crew · D</button>':''}</div>
    <strong>${lane.title}<b>${entry==='On station'?'Inside':entry==='No entry'?'No ETA':'ETA '+entry}</b></strong>
    <p class="${lane.closed?'late':''}">${lane.text==='Open'?'Traffic clear now':lane.text}</p>
    ${lane.detail?'<p>'+lane.detail+'</p>':''}
    ${entry==='On station'?'<p>'+hold+'</p>':''}
    ${conflict?'<p class="late">'+conflict+'</p>':''}
    ${entry==='No entry'?'<p class="late">No entry by '+clock(s.deadline)+(route===current?' on current orders.':' if switched.')+'</p>':''}
    ${late?'<p class="late">Too late for a full hold</p>':''}
    ${timing(route)}
    ${route===current?crewTable(s,crew):''}
  </section>`
  }
  const cost=[s.battle.waypoint?'clears W1':'',s.battle.plan.seconds?'resets '+s.battle.plan.seconds+' s held':''].filter(Boolean)
  return `<section id="passageReview">
    <header>Paused ${clock(s.time)} → Limit ${clock(s.deadline)}</header>
    ${lossAt?'<p class="late">Flooding · loss at '+clock(lossAt)+' on current orders.</p>':''}
    ${row(current,s.battle.guided?'Current course':'Manual course')}
    ${row(alternate,'Proposed course')}
    ${compare?'<div class="arrivalDelta">Entry if switched <b>'+delta+'</b></div>':''}
    <p>Switching sets ${speed}&nbsp;kn${cost.length?' and '+cost.join(' and '):''}.</p>
    <p>${s.battle.secured?'':'Hold locked until objective complete. '}Hold ${s.goal.hold}&nbsp;s including entry. Stripes show traffic. No new damage or delays assumed.</p>
    <footer class="${alternate.noWindow?'miss':''}"><button data-act="close">Keep course</button><button data-act="confirmPassage">Switch to ${alternate.lane.title.split(' ')[0]}</button></footer>
  </section>`
}
