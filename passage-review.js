import {forecast,order} from './sim.js'
import {clock} from './operations.js'
import {inside} from './battle.js'
import {laneReadout,holdStatus} from './watch-line.js'
import {transitConflict} from './traffic.js'

function estimate(s){
  const projection=forecast(s)
  const arrived=inside(s)
  const eta=arrived?1:projection.arrival
  const lane=laneReadout(s,s.battle.traffic.diverted?'alternate':'main')
  const conflict=transitConflict(s,eta)
  const remaining=s.goal.hold-s.battle.plan.seconds
  const late=!!eta&&(s.time+eta+remaining-1>s.deadline||
    !!conflict&&s.battle.traffic.opens+s.goal.hold-1>s.deadline)
  return {projection,lane,late,conflict,hold:holdStatus(s,lane),entry:arrived?'On station':eta?clock(s.time+eta):'No entry'}
}

export function comparePassages(s){
  if(!s?.battle?.civilianCrossing||s.result||s.repairing)return
  // A single fork on demand. Only the confirmation writes a journal row.
  const proposed=structuredClone(s)
  if(!order(proposed,'divert'))return
  return {goal:proposed.goal,current:estimate(s),alternate:estimate(proposed),speed:proposed.targetSpeed}
}

export function passageMarkup(s,{current,alternate,speed}){
  const difference=alternate.projection.arrival-current.projection.arrival
  const compare=Number.isFinite(difference)&&!inside(s)&&alternate.entry!=='On station'
  const duration=Math.abs(difference)
  const delta=duration?(duration>=60?Math.floor(duration/60)+' min ':'')+duration%60+' s '+(difference>0?'later':'earlier'):'Same entry time'
  const row=({lane,entry,late,conflict,hold},label)=>`<section>
    <div>${label}</div>
    <strong>${lane.title}<b>${entry==='On station'?'Inside':entry==='No entry'?'No ETA':'ETA '+entry}</b></strong>
    <p class="${lane.closed?'late':''}">${lane.text==='Open'?'Traffic clear now':lane.text}</p>
    ${lane.detail?'<p>'+lane.detail+'</p>':''}
    ${entry==='On station'?'<p>'+hold+'</p>':''}
    ${conflict?'<p class="late">'+conflict+'</p>':''}
    ${entry==='No entry'?'<p class="late">Cannot reach on this course by '+clock(s.deadline)+'.</p>':''}
    ${late?'<p class="late">Too late for a full hold</p>':''}
  </section>`
  const cost=[s.battle.waypoint?'clears W1':'',s.battle.plan.seconds?'resets '+s.battle.plan.seconds+' s held':''].filter(Boolean)
  return `<section id="passageReview">
    <header>Paused ${clock(s.time)} · Limit ${clock(s.deadline)}</header>
    ${row(current,s.battle.guided?'Current course':'Manual course')}
    ${row(alternate,'Proposed course')}
    ${compare?'<div class="arrivalDelta">Entry if switched <b>'+delta+'</b></div>':''}
    <p>Switching sets ${speed}&nbsp;kn${cost.length?' and '+cost.join(' and '):''}.</p>
    <p>${s.battle.secured?'':'Complete the objective first. '}Stay inside for ${s.goal.hold}&nbsp;s. Traffic resets the hold. Entry estimates exclude future delays.</p>
    <footer><button data-act="close">Keep course</button><button data-act="confirmPassage">Switch to ${alternate.lane.title.split(' ')[0]}</button></footer>
  </section>`
}
