import {clock} from './operations.js'
import {plan} from './sector.js'
import {condition,validIntegrity} from './integrity.js'
import {sectors,threat,standing,outlook} from './front.js'
import {warMap} from './warMap.js'

export function validFront(c){
  const int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max
  return !!c&&(c.reserveUsed===undefined||typeof c.reserveUsed==='boolean')&&(!c.systems||validIntegrity(c.systems))&&int(c.seed,0,4294967295)&&int(c.turn,1,12)&&Array.isArray(c.front)&&c.front.length===5&&
    c.front.every(v=>int(v,-2,2))&&Number.isFinite(c.hull)&&c.hull>=0&&c.hull<=100&&int(c.repairs,0,2)&&
    int(c.ammo,0,6)&&[null,'win','loss'].includes(c.result)&&[c.report,c.reason].every(t=>typeof t==='string'&&t.length<=200&&!/[<>&]/.test(t))
}
const signed=n=>n>0?'+'+n:String(n)
const verdict=after=>after.result==='loss'?'Defeat':after.result==='win'?'Victory':''
function projection(after){
  return verdict(after)||'Balance '+signed(after.balance)
}
export function lineBrief(c,i){
  const route=plan(c,i),{success,failure}=outlook(c,i)
  const push=threat(c)
  const consequence=push===i?'Blocks the push at '+sectors[push]+'.':sectors[push]+' still loses one step.'
  return `<div class="lineDuty">
    <span>Patrol orders</span><h3>${sectors[i]}</h3>
    <div>${route.title} <time>Relief ${clock(route.deadline)}</time></div>
  </div>
  <div class="lineForecast">
    <strong>On victory</strong>
    <div>Control <b>${signed(c.front[i])} → ${signed(success.front[i])}</b></div>
    <div>Balance <b>${signed(standing(c).balance)} → ${signed(success.balance)}</b></div>
    <p>${consequence} ${verdict(success)?'Campaign '+(success.result==='win'?'won.':'lost.'):''}</p>
    <p>Return without a win · ${projection(failure)}</p>
  </div>
  <button data-sector="${i}">Sail to ${sectors[i]}</button>`
}
function port(c,next){
  const refit=outlook(c,'refit').success
  const cover=!c.reserveUsed&&outlook(c,'cover').success
  return `<section class="linePort" aria-label="Port">
    <div><strong>Sable · ${hullState(c)}</strong>
      <span>${c.ammo} ${c.ammo===1?'torpedo':'torpedoes'} · ${c.repairs} ${c.repairs===1?'kit':'kits'}</span>
      <span>Refit restores hull and stores in one turn.</span></div>
    <button data-act="refit">Refit <small>${sectors[next]} ${signed(c.front[next])} → ${signed(refit.front[next])} · ${projection(refit)}</small></button>
    <button data-act="cover" ${cover?'':'disabled'}>Covered refit${cover?' · 1 left':''} <small>${cover?sectors[next]+' holds · '+projection(cover):'Reserve spent'}</small></button>
  </section>`
}
export function command(c,saved,recovered){
  const next=c.result?-1:threat(c),score=standing(c)
  return `<div class="lineMeta">Series ${c.seed} <b>Turn ${c.turn}/12</b></div>
  <div class="lineLayout">
    <section class="lineChart">
      ${warMap(c,next)}
      <div class="lineScore"><span>Ours <b>${score.ours}/3</b></span><span>Enemy <b>${score.theirs}/3</b></span><span>Balance <b>${signed(score.balance)}</b></span></div>
      ${c.result?'':`<p class="linePush"><b>Enemy push · ${sectors[next]}</b> Select a sector · ← →</p>`}
    </section>
    <section id="lineBrief" aria-live="polite" aria-atomic="true">
      ${c.result?`<h3>Campaign ${c.result==='win'?'won':'lost'}</h3><p>${c.reason}</p><p>Sable · ${hullState(c)}</p>`:lineBrief(c,next)}
    </section>
  </div>
  <div class="lineFoot">
    <p class="lineReport">${recovered?'<strong>Previous campaign checkpoint restored.</strong> ':''}${saved?'':'<strong>Storage unavailable. Progress is temporary.</strong> '}${c.report}</p>
    ${c.result?'':port(c,next)}
    <div class="ports">
      <details><summary>Campaign rules</summary><p>Secure three sectors at +2 before the enemy holds three at −2. At the end of turn 12 you need a positive balance across all five sectors. Only winning in the threatened sector or using covered refit prevents a one-step loss there. Losing Sable ends the campaign. The reserve covers one refit per campaign.</p></details>
      <button data-act="newWar">New campaign</button><button data-act="home">Title screen</button>
    </div>
  </div>`
}
export function hullState(s){
  const m=s.systems||s.battle?.own
  return !s.hull?'Lost':m&&condition(m).flooding?'Flooding':s.hull<50?'Critical':s.hull<100?'Damaged':'Sound'
}
export const doctrine=keys=>`<p>Complete the route before the rival crew and the relief deadline. The rival’s current stop appears beside its name. A red countdown means the rival is holding the final station. Ties go to Sable. Rime requires a continuous minute on station. Cross both gates in Sula or Hest. In Varg or Narvik, hold each relay for 20 consecutive seconds inside its circle and marked depth range. Leaving either resets that relay’s timer. The other submarine can still be afloat when you win.</p>
<p>Run to a station to engage steering assistance for that leg at 16 kn or your higher ordered speed. It slows to a stop inside a timed circle. At a depth-marked relay, Run to also sets depth once. You can change it manually. A manual heading cancels assistance. Choose the next leg yourself. Repairs stop the engines until you order speed again.</p>
<p>The clock runs continuously. Fire torpedo spends a store immediately. The crew reports the outcome later. Damage and flooding continue while you change views or issue orders.</p>
<p>Drive damage limits speed. Helm damage slows turns. A trim fault locks depth. Repair stops propulsion and assigns a crew for one minute. A leak can keep spreading while they work. Refit between patrols to restore all compartments.</p>
<p>${keys.view} switches views. In Exterior, switch between Sable and the opposing boat. ${keys.pause} pauses and ${keys.rate} changes time compression.</p>`
