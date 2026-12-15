import {forecast,order} from './sim.js'
import {clock} from './operations.js'
import {inside} from './battle.js'
import {laneReadout} from './watch-line.js'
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
  return {projection,lane,late,conflict,entry:arrived?'On station':eta?clock(s.time+eta):'No entry'}
}

export function comparePassages(s){
  if(!s?.battle?.civilianCrossing||s.result||s.repairing)return
  // A single fork on demand. Only the confirmation writes a journal row.
  const proposed=structuredClone(s)
  if(!order(proposed,'divert'))return
  return {goal:proposed.goal,current:estimate(s),alternate:estimate(proposed),speed:proposed.targetSpeed}
}

export function passageMarkup(s,{current,alternate,speed}){
  const row=({lane,entry,late,conflict},label)=>`<section>
    <div>${label}<b>${entry}</b></div>
    <strong>${lane.title}</strong>
    <p class="${lane.closed?'late':''}">${lane.text}</p>
    ${conflict?'<p class="late">'+conflict+'</p>':''}
    ${entry==='No entry'?'<p class="late">No entry on this course by '+clock(s.deadline)+'.</p>':''}
    ${late?'<p class="late">Too late for a full hold</p>':''}
  </section>`
  const cost=[s.battle.waypoint?'clears W1':'',s.battle.plan.seconds?'resets '+s.battle.plan.seconds+' s held':''].filter(Boolean)
  return `<section id="passageReview">
    <header>Paused ${clock(s.time)} · Limit ${clock(s.deadline)}</header>
    ${row(current,s.battle.guided?'Current · Entry':'Manual · Entry')}
    ${row(alternate,'If switched · Entry')}
    <p>Switching orders ${speed}&nbsp;kn${cost.length?' and '+cost.join(' and '):''}.</p>
    <p>${s.battle.secured?'':'Complete the objective first. '}Stay inside for ${s.goal.hold}&nbsp;s while clear. Estimates exclude future delays.</p>
    <footer><button data-act="close">Keep course</button><button data-act="confirmPassage">Switch to ${alternate.lane.title.split(' ')[0]}</button></footer>
  </section>`
}
