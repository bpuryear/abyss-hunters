import {seaState,pilotShift} from './weather.js'
import {vesselFor} from './regions.js'
import {schedule} from './traffic.js'
import {clock} from './operations.js'

const days=[1,2,3,4,5]
export function sailingBoard(c,roster){
  const headings=days.map(day=>`<th scope="col" ${day===c.turn?'aria-current="date"':''}>${day===c.turn?'Today':'Day '+day}</th>`).join('')
  const lines=roster.slice(0,3).map((job,i)=>{
    const done=c.fleet[i]===2
    const crossing=schedule(c,i)
    const ship=vesselFor(c,'P'+crossing.slot)
    const cells=days.map(day=>{
      const state=seaState(c,i,day)
      const past=day<c.turn||done
      return `<td class="${past?'past':state}" ${day===c.turn?'aria-current="date"':''}>${past?'—':state}</td>`
    }).join('')
    return `<tr class="${done?'complete':''}"><th scope="row">${i+1} · ${job.title} ${c.fleet[i]===1?'· Damaged':''}
      <small>${job.task} · ${vesselFor(c,job.id).name}</small>
      <small>${job.effect}</small></th>
      ${cells}
      <td>${done?'Clear':`<button data-job="${i}" aria-label="Quick start · ${job.title}">Quick start</button><button data-voyage="${i}" aria-label="Sail approach · ${job.title}">Sail 8+ km</button>`}</td></tr>
      ${done?'':`<tr class="shipping"><td colspan="7">Today’s main passage closure ${clock(crossing.closes)}–${clock(crossing.opens)} · ${ship.name} crossing</td></tr>`}`
  }).join('')
  return `<table class="met"><thead><tr><th scope="col">Five-day forecast</th>${headings}<th scope="col">Orders</th></tr></thead><tbody>${lines}</tbody></table>
    <p class="metKey">Both return circles move with the weather. <strong>Calm</strong> brings them ${-pilotShift.Calm} m closer. <strong>Gale</strong> moves them ${pilotShift.Gale} m farther out. Settled seas keep the usual distance.</p>`
}
