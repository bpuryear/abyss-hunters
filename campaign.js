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
function forecastText(after){
  return after.result==='loss'?'Defeat':after.result==='win'?'Victory':signed(after.balance)
}
function deployments(c,next){
  const loss=outlook(c,'refit').success
  const cover=!c.reserveUsed&&outlook(c,'cover').success
  const exposed=sectors[next]+' '+signed(c.front[next])+' → '+signed(loss.front[next])
  return `<section class="deployments">
    <h3>Deploy Sable</h3>
    <div class="manifest"><span>Sector</span><span>Duty</span><span>Relief</span><span>Control</span><span>Balance</span><span></span></div>
    ${sectors.map((name,i)=>{
      const route=plan(c,i),after=outlook(c,i).success
      const duty=route.type==='crossing'?'Gates':route.type==='relay'?'Relays':'Hold'
      return `<button class="manifest${i===next?' threat':''}" data-sector="${i}">
        <strong>${name}</strong><span>${duty}</span><time>${clock(route.deadline)}</time>
        <span>${signed(c.front[i])} → ${signed(after.front[i])}</span><b>${forecastText(after)}</b><span class="sail">Sail</span></button>`
    }).join('')}
    <p>Control and projected balance assume a patrol win. If Sable returns without winning, ${sectors[next]} loses one step.${loss.result?' <strong>That ends the campaign in '+(loss.result==='win'?'victory':'defeat')+'.</strong>':''}</p>
    <h3>Refit · one turn</h3>
    <button class="dockOption" data-act="refit"><strong>Refit</strong><span>${exposed}</span><b>${forecastText(loss)}</b></button>
    <button class="dockOption" data-act="cover" ${c.reserveUsed?'disabled':''}><strong>Covered refit</strong><span>${c.reserveUsed?'Reserve spent':sectors[next]+' holds'}</span><b>${cover?forecastText(cover):'—'}</b></button>
    <p>Both restore Sable and all stores. The reserve can cover one refit per campaign.</p>
  </section>`
}
export function command(c,saved,recovered){
  const next=threat(c),score=standing(c)
  return `<div class="dispatch-line"><span>SABLE · ${hullState(c).toUpperCase()} · ${c.ammo} ${c.ammo===1?'TORPEDO':'TORPEDOES'} · ${c.repairs} ${c.repairs===1?'KIT':'KITS'}</span><span>Series ${c.seed} · Turn ${c.turn}/12</span></div>
  <div class="warDesk"><section>
    ${warMap(c,c.result?-1:next)}
    <div class="lineScore"><span>Ours <b>${score.ours}/3</b></span><span>Enemy <b>${score.theirs}/3</b></span><span>Balance <b>${signed(score.balance)}</b></span></div>
    <p>${recovered?'<strong>Previous campaign checkpoint restored.</strong> ':''}${c.report} ${saved?'':'Storage unavailable. Progress is temporary.'}</p>
    ${c.result?`<p><strong>Campaign ${c.result==='win'?'won':'lost'}.</strong> ${c.reason}</p>`:`
    <p class="push"><strong>Enemy push · ${sectors[next]}</strong><br>Win at ${sectors[next]} to block the push. Sail elsewhere and ${sectors[next]} loses one step.</p>
    <p>Hold three sectors at +2 before the enemy holds three at −2. At the end of turn 12, the sum of all five sectors must be positive.</p>`}
  </section>${c.result?'':deployments(c,next)}</div>
  <div class="ports"><button data-act="newWar">New campaign</button><button data-act="home">Title screen</button></div>`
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
