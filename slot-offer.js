import {clock} from './operations.js'
import {order} from './sim.js'
import {passageWindows,projectHold} from './passage-window.js'

export {bookingDue} from './permit104.js'

// Estimate with published traffic and helm only. Keep the time horizon
// beyond both slots so the captain can see how far a route may run late.
export function slotEstimate(s,outer){
  const copy=structuredClone(s)
  if(!order(copy,outer?'outerSlot':'northSlot'))return
  const close=copy.deadline
  copy.deadline=1440
  const schedule=passageWindows(copy)
  const {finish,noWindow}=projectHold(copy,{...schedule,unknown:false},undefined,outer&&s.time===60?180:undefined)
  return {close,finish,noWindow,unknown:schedule.unknown}
}

export function offerMarkup(s){
  const d=s.battle.duty
  const revised=!!d.revision
  function row(outer){
    const {close,finish,noWindow,unknown}=slotEstimate(s,outer)
    const left=close-finish
    const margin=finish?Math.abs(left)+(left<0?' s late':' s spare'):noWindow?'Past 24:00':'Traffic uncertain'
    return `<tr><th scope="row">${outer?'Outer reach':'North passage'}<small>${outer&&!revised?'Auto · stop':'Auto · 16 kn'}</small></th>
      <td>${clock(close)}</td><td>${finish?clock(finish)+(unknown?'*':''):'—'}</td>
      <td class="${left<0||!finish?'tight':''}">${margin}</td>
      <td><button data-act="${outer?'outer':'north'}Slot">${revised?(outer?'Switch to':'Keep'):'Book'} ${outer?'Outer':'North'}</button></td></tr>`
  }
  const table=`<table><thead><tr><th>Passage</th><th>Finish by</th><th>Est. finish</th><th>Margin</th><th></th></tr></thead>
      <tbody>${row(false)}${row(true)}</tbody></table>`
  if(revised)return `<section id="slotOffer">
    <header>PORT CONTROL　 /　02:00 <span>Clock · min / sec</span></header>
    <p><b>${d.revision}</b></p>
    <p>North is booked. Keep it or switch to Outer. This choice is final. Shore keeps the watch either way.</p>
    ${table}
    <p>Both choices clear your waypoint and set direct Auto helm at 16 kn. Missing the deadline ends the patrol.</p>
    <footer>Estimates include the ${s.goal.hold} s hold. * Unconfirmed traffic may delay your finish.</footer>
  </section>`
  return `<section id="slotOffer">
    <header>PORT CONTROL　 /　01:00 <span>Clock · min / sec</span></header>
    <p>${d.mode==='exchange'?'North bookings get a schedule update and one chance to switch at 02:00. Outer bookings are final.':'One pilot per ship. Booking sets direct Auto helm and gives up the other passage.'}</p>
    ${table}
    <p><b>North</b>　Shore takes your watch. Auto sets 16 kn for immediate departure.</p>
    <p><b>Outer</b>　Auto stops Sable. Be within 900 m of the start at 03:00. If Bergen is late, hold until she arrives or shore takes over at 04:00. <strong>After relief, set 16 kn manually.</strong></p>
    <footer>Estimates include the ${s.goal.hold} s hold at destination and assume 16 kn, with Outer restarting at 03:00. * Outer traffic is unconfirmed and may delay your finish.</footer>
  </section>`
}
