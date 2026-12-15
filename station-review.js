import {pilotOffer,boardingEnd} from './patrol-duty.js'
import {pilotTimes} from './return-pilot.js'
import {stationWatch} from './command-watch.js'
import {order,forecast} from './sim.js'
import {clock} from './operations.js'

// Compare direct courses from one public fix. No future traffic or
// dispatch is sampled. The entry tick counts toward each posted hold.
export function pilotOutlook(s,outer){
  const trial=structuredClone(s)
  if(!!trial.battle.traffic.diverted!==outer)order(trial,'divert')
  if(trial.battle.waypoint)order(trial,'waypoint',null)
  if(!trial.battle.guided)order(trial,'guide')
  order(trial,'speed',16)
  const now=forecast(trial).arrival
  trial.targetSpeed=0
  trial.goal.hold=12
  const later=forecast(trial,false,undefined,undefined,boardingEnd).arrival
  return {now:now&&s.time+now+trial.battle.traffic[outer?'alternate':'main'].hold-1,
    later:later&&s.time+later+11}
}

function pilotRow(s,outer){
  const {now,later}=pilotOutlook(s,outer)
  const cell=time=>time&&time<=s.deadline?'<td>'+clock(time)+'</td>':'<td class="miss">Late'+(time?' '+clock(time):'')+'</td>'
  return '<tr><th scope="row">'+(outer?'Outer':'North')+'</th>'+cell(now)+cell(later)+'</tr>'
}

export function stationReview(s){
  if(pilotOffer(s))return {html:`<section id="stationReview">
    <header>03:00 · Watch complete</header>
    <h3>Take a relief pilot aboard?</h3>
    <p>Depart now with the port schedule. <strong>${pilotTimes(s.battle.traffic).replaceAll(' s','&nbsp;s')}</strong>. Fjord can still move the short hold to the other passage.</p>
    <p>Or stay stopped until <strong>05:15</strong>. Both passages then require 12 uninterrupted seconds, even if Fjord arrives alone. Traffic can reset the hold. The deadline stays at ${clock(s.deadline)}.</p>
    <table><thead><tr><th>Est. finish</th><th>Leave now</th><th>With pilot</th></tr></thead>
    <tbody>${pilotRow(s,false)}${pilotRow(s,true)}</tbody></table>
    <p>Direct Auto at 16 kn with clear passages, posted holds and no new damage. Moving cancels boarding. Resume time to board. The clock pauses at completion.</p>
    <footer><button data-act="close">Back · stay stopped</button><button data-act="takePilot">Board pilot · 2:15</button></footer>
  </section>`}
  const current=stationWatch(s)
  if(!current)return
  const speed=current.recall?16:0
  const proposal=structuredClone(s)
  const change=!s.repairing&&s.targetSpeed!==speed
  if(change)order(proposal,'speed',speed)
  const alternate=change?stationWatch(proposal):null
  const row=(label,estimate)=>`<tr><th scope="row">${label}</th><td>${Math.ceil(estimate.gap)} m</td><td class="${estimate.passes?'':'miss'}">${estimate.passes?'Pass':'Miss'}</td></tr>`
  const text=speed?'Set 16 kn':'Stop engines'
  const hold=Math.max(s.battle.traffic.main.hold,s.battle.traffic.alternate.hold)
  return {speed,change,html:`<section id="stationReview">
    <header>Paused ${clock(s.time)} · ${180-s.time} s to check</header>
    <p>${current.recall?'Recall · Be more than':'Relief · Stay within'} <strong>900 m</strong> ${current.recall?'from':'of'} the start at <strong>03:00</strong>. Missing the check ends the patrol.</p>
    <table><thead><tr><th>Engine order</th><th>Est. 03:00</th><th>Check</th></tr></thead>
    <tbody>${row('Keep '+s.targetSpeed+' kn',current)}${alternate?row(text,alternate):''}</tbody></table>
    <p>${s.repairing?'Repair ends at '+clock(s.time+s.repairing)+'. Set speed after work.':'Estimates keep the current helm and assume no further damage.'}</p>
    <footer class="${alternate?.passes?'viable':''}"><button data-act="close">Keep orders</button>${change?'<button data-act="stationSpeed">'+text+'</button>':''}</footer>
    ${current.recall?'':'<p>Stopped at 03:00? Press W then to board a pilot. Wait 2:15 for 12 s holds at both passages.</p>'}
    <h3>Request shore relief</h3>
    <p>Shore takes the watch immediately. You give up mission credit and can still bring Sable home. Both passages will require ${hold} seconds clear by ${clock(s.deadline)}. Helm orders stay in effect.</p>
    <button data-act="handover">Forfeit assignment and withdraw</button>
  </section>`}
}
