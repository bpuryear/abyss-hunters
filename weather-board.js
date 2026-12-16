import {seaState,pilotShift} from './weather.js'
import {vesselFor} from './regions.js'
import {schedule} from './traffic.js'
import {clock} from './operations.js'
import {roster,patrolWindow} from './breakwater.js'
import {voyageInfo} from './voyage.js'

const days=[1,2,3,4,5]
export function sailingBoard(c,selected){
  const headings=days.map(day=>`<th scope="col" ${day===c.turn?'aria-current="date"':''}>${day===c.turn?'Today':'Day '+day}</th>`).join('')
  const lines=roster.slice(0,3).map((job,i)=>{
    const done=c.fleet[i]===2
    const cells=days.map(day=>{
      const state=seaState(c,i,day)
      const past=day<c.turn||done
      return `<td class="${past?'past':state}" ${day===c.turn?'aria-current="date"':''}>${past?'—':state}</td>`
    }).join('')
    return `<tr class="${done?'complete':selected===i?'chosen':''}"><th scope="row">${i+1} · ${job.name}${done?' ✓':''}</th>${cells}</tr>`
  }).join('')
  return `<table class="met"><thead><tr><th scope="col">Five-day forecast</th>${headings}</tr></thead><tbody>${lines}</tbody></table>`
}

export function regionalDeparture(c,i,sail){
  const job=roster[i]
  if(sail){
    const info=route=>voyageInfo(c,{job:i,route,elapsed:0})
    const direct=info('direct'),tender=info('tender')
    const limit=v=>clock(patrolWindow(c,i)+v.window)
    return `<div>Choose at ${clock(direct.dispatch)} · Patrol limits<br>Direct ${direct.total.toFixed(1)} km · <b>${limit(direct)}</b> or Tender · <b>${limit(tender)}</b> + return service</div>
      <button data-voyage="${i}">Sail to dispatch · ${job.title}</button>`
  }
  const t=schedule(c,i)
  return `<div>Patrol limit <b>${clock(patrolWindow(c,i))}</b> · Main exit closed ${clock(t.closes)}–${clock(t.opens)} · ${vesselFor(c,'P'+t.slot).name} crossing</div>
    <button data-job="${i}">Quick start · ${job.title}</button>`
}

export function regionBrief(c,i,sail=false){
  const job=roster[i],weather=seaState(c,i),shift=pilotShift[weather]
  return `<div><h3>${i+1} · ${job.title}</h3>
    <b>${job.task}</b> · ${vesselFor(c,job.id).name}${c.fleet[i]?' · Damaged':''}</div>
    <div>${job.effect}</div>
    <div><b>${weather}</b> · Both exits ${shift?Math.abs(shift)+' m '+(shift<0?'closer':'farther out'):'at normal distance'}</div>
    <div class="routes" role="radiogroup" aria-label="Departure">
      <label><input type="radio" name="departure" id="quickRoute" ${sail?'':'checked'}>Quick start</label>
      <label><input type="radio" name="departure" id="sailRoute" ${sail?'checked':''}>Sail approach</label>
    </div>
    <div id="departure">${regionalDeparture(c,i,sail)}</div>`
}
