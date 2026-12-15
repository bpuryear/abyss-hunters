import {forecast,order} from './sim.js'
import {waterPreview} from './damage-sheet.js'
import {clock} from './operations.js'
import {inside} from './battle.js'
import {laneReadout,holdStatus} from './watch-line.js'
import {passageWindows,holdWindow} from './passage-window.js'
import {transitConflict} from './traffic.js'

function estimate(s,live){
  const visits=new Uint8Array(s.deadline-s.time+1)
  const projection=forecast(s,false,(t,x,y)=>{
    visits[t]=Math.hypot(x-s.goal.x,y-s.goal.y)<=s.goal.radius
  })
  const schedule=passageWindows(s)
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
  // A single fork on demand. Only the confirmation writes a journal row.
  const proposed=structuredClone(s)
  if(!order(proposed,'divert'))return
  const lost=waterPreview(s).lost
  return {lossAt:lost?s.time+lost:undefined,goal:proposed.goal,current:estimate(s,s),alternate:estimate(proposed,s),speed:proposed.targetSpeed}
}

export function passageMarkup(s,{current,alternate,speed,lossAt}){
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
    <div>${label}</div>
    <strong>${lane.title}<b>${entry==='On station'?'Inside':entry==='No entry'?'No ETA':'ETA '+entry}</b></strong>
    <p class="${lane.closed?'late':''}">${lane.text==='Open'?'Traffic clear now':lane.text}</p>
    ${lane.detail?'<p>'+lane.detail+'</p>':''}
    ${entry==='On station'?'<p>'+hold+'</p>':''}
    ${conflict?'<p class="late">'+conflict+'</p>':''}
    ${entry==='No entry'?'<p class="late">Cannot reach on this course by '+clock(s.deadline)+'.</p>':''}
    ${late?'<p class="late">Too late for a full hold</p>':''}
    ${timing(route)}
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
    <p>${s.battle.secured?'':'Hold locked until objective complete. '}Hold ${s.goal.hold}&nbsp;s including entry. Stripes show traffic. Estimates assume no new delays.</p>
    <footer class="${alternate.noWindow?'miss':''}"><button data-act="close">Keep course</button><button data-act="confirmPassage">Switch to ${alternate.lane.title.split(' ')[0]}</button></footer>
  </section>`
}
