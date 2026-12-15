import {stationWatch} from './command-watch.js'
import {order} from './sim.js'
import {clock} from './operations.js'

export function stationReview(s){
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
    <h3>Request shore relief</h3>
    <p>Shore takes the watch immediately. You give up mission credit and can still bring Sable home. Both passages will require ${hold} seconds clear by ${clock(s.deadline)}. Helm orders stay in effect.</p>
    <button data-act="handover">Forfeit assignment and withdraw</button>
  </section>`}
}
