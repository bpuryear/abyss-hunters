import {pilotOffer} from './patrol-duty.js'
import {pilotOutlook} from './pilot-outlook.js'
export {pilotOutlook}
import {stationWatch} from './command-watch.js'
import {order} from './sim.js'
import {clock} from './operations.js'

function speedRow(s,kn){
  const cell=time=>{
    if(!time)return '<td class="miss">Late</td>'
    return '<td'+(time>s.deadline?' class="miss"':'')+'>'+clock(time)+'</td>'
  }
  const pair=outer=>{
    const {now,later}=pilotOutlook(s,outer,kn)
    return cell(now)+cell(later)
  }
  return `<tr${kn===16?' class="cruise"':''}><th scope="row">${kn} kn</th>${pair(false)}${pair(true)}</tr>`
}

export function stationReview(s){
  if(pilotOffer(s)){
    const t=s.battle.traffic
    return {html:`<section id="stationReview" class="pilotTable">
    <header>03:00 · Watch complete · ${t.diverted?'Outer':'North'} selected · Limit ${clock(s.deadline)}</header>
    <h3>Take a relief pilot aboard?</h3>
    <p>Leave now with North at ${t.main.hold}&nbsp;s and Outer at ${t.alternate.hold}&nbsp;s. If Fjord arrives alone by ${clock(s.battle.convoy.pilotAt)}, the holds swap. Board until <strong>05:15</strong> for 12&nbsp;s on either route.</p>
    <table aria-label="Estimated finish by speed and passage">
    <thead><tr><th>Est. finish</th><th colspan="2">North</th><th colspan="2">Outer</th></tr>
    <tr><th>Order</th><th>Leave now</th><th>Board</th><th>Leave now</th><th>Board</th></tr></thead>
    <tbody>${[14,16,18,20,24,28].map(kn=>speedRow(s,kn)).join('')}</tbody></table>
    <p>Direct Auto, clear passages, no new damage. Above 16 kn, drive cooling can slow the boat. Traffic can reset a hold.</p>
    <p>Preview only. To depart, go back and set course and speed. To board, stay stopped and resume time. Moving cancels boarding.</p>
    <footer><button data-act="close">Back · stay stopped</button><button data-act="takePilot">Board pilot · 2:15</button></footer>
  </section>`}
  }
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
