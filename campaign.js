import {condition,validIntegrity} from './integrity.js'
import {sectors,threat} from './front.js'
import {warMap} from './warMap.js'

export function validFront(c){
  const int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max
  return !!c&&(!c.systems||validIntegrity(c.systems))&&int(c.seed,0,4294967295)&&int(c.turn,1,12)&&Array.isArray(c.front)&&c.front.length===5&&
    c.front.every(v=>int(v,-2,2))&&Number.isFinite(c.hull)&&c.hull>=0&&c.hull<=100&&int(c.repairs,0,2)&&
    int(c.ammo,0,6)&&[null,'win','loss'].includes(c.result)&&[c.report,c.reason].every(t=>typeof t==='string'&&t.length<=200&&!/[<>&]/.test(t))
}
export function command(c,saved){
  const next=threat(c)
  return `<div class="dispatch-line">SABLE · ${c.seed} / ${hullState(c).toUpperCase()} · ${c.ammo} TORPEDOES · ${c.repairs} KITS<span>${c.turn}/12</span></div>
    ${warMap(c,c.result?-1:next)}
    <p>${c.report} ${saved?'':'Storage unavailable. Progress is temporary.'}</p>
    ${c.result?`<p><strong>Campaign ${c.result==='win'?'won':'lost'}.</strong> ${c.reason}</p>`:`
    <p><strong>Enemy push at ${sectors[next]}.</strong> Win there to block it or lose one step there. Pick a sector below. Each victory adds two steps. Hold three sectors at +2 or lead after turn 12.</p>
    <div class="stationsheet">${sectors.map((name,i)=>`<button data-sector="${i}" class="${i===next?'threat':''}">${name}<small>${c.front[i]>0?'+':''}${c.front[i]} ${i===next?'◆':''}</small></button>`).join('')}</div>`}
    <div class="ports">${c.result?'':'<button data-act="refit">Refit · spend one turn</button>'}<button data-act="newWar">New campaign</button><button data-act="home">Title screen</button></div>`
}

export function hullState(s){
  const m=s.systems||s.battle?.own
  return !s.hull?'Lost':m&&condition(m).flooding?'Flooding':s.hull<50?'Critical':s.hull<100?'Damaged':'Sound'
}
export const doctrine=`<p>Keep Sable afloat and secure the gold sector before time runs out. The opposing submarine can founder from progressive flooding. Return inside the circle to claim the sector.</p>
<p>The clock runs continuously. Fire torpedo spends a store immediately. The crew reports the outcome later. Damage and flooding continue while you change views or issue orders.</p>
<p>Drive damage limits speed. Helm damage slows turns. A trim fault locks depth. Repair stops propulsion and assigns a crew for one minute. A leak can keep spreading while they work. Refit between patrols to restore all compartments.</p>
<p>V switches views. In External, switch between Sable and the opposing boat. Space pauses and T changes time compression.</p>`
