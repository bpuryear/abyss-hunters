import {sectors,threat} from './front.js'
import {warMap} from './warMap.js'
import {clock} from './operations.js'
import {inside} from './battle.js'

export function validFront(c){
  const int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max
  return !!c&&int(c.seed,0,4294967295)&&int(c.turn,1,12)&&Array.isArray(c.front)&&c.front.length===5&&
    c.front.every(v=>int(v,-2,2))&&Number.isFinite(c.hull)&&c.hull>=0&&c.hull<=100&&int(c.repairs,0,2)&&
    int(c.ammo,0,6)&&[null,'win','loss'].includes(c.result)&&[c.report,c.reason].every(t=>typeof t==='string'&&t.length<=200&&!/[<>&]/.test(t))
}
export function command(c,saved){
  const next=threat(c)
  return `<div class="dispatch-line">SABLE · ${c.seed} / ${Math.ceil(c.hull)}% HULL · ${c.ammo} TORPEDOES · ${c.repairs} KITS<span>${c.turn}/12</span></div>
    ${warMap(c,c.result?-1:next)}
    <p>${c.report} ${saved?'':'Storage unavailable. Progress is temporary.'}</p>
    ${c.result?`<p><strong>Campaign ${c.result==='win'?'won':'lost'}.</strong> ${c.reason}</p>`:`
    <p><strong>Enemy push at ${sectors[next]}.</strong> Win there to block it or lose one step there. Pick a sector below. Each victory adds two steps. Hold three sectors at +2 or lead after turn 12.</p>
    <div class="stationsheet">${sectors.map((name,i)=>`<button data-sector="${i}" class="${i===next?'threat':''}">${name}<small>${c.front[i]>0?'+':''}${c.front[i]} ${i===next?'◆':''}</small></button>`).join('')}</div>`}
    <div class="ports">${c.result?'':'<button data-act="refit">Refit · spend one turn</button>'}<button data-act="newWar">New campaign</button><button data-act="home">Title screen</button></div>`
}

export const doctrine=`<p>Take the gold circle. Every minute after 04:00 both crews resolve one order. Outside the circle, the rival gains a point and your order lapses.</p>
<p>Win three points or reduce the enemy’s strength to zero. The enemy wins ties. At enemy match point a new torpedo spends one available focus to stop an advance.</p>
<p><b>Press</b> gains one point unless struck. <b>Brace</b> cancels a strike and restores one focus. A strike otherwise costs 28 hull.</p>
<p><b>Torpedo</b> spends one round of ammunition. Next turn, commit the crew to score two damage and cancel an advance, or change orders and forfeit the attack. A guard costs one focus to overcome. Your crew starts with one focus each patrol.</p>
<p>Repairs in the final minute of a watch replace your order. Space pauses. T cycles time. V switches views. Orders resolve when the watch ends.</p>`
export function watch(s){
  const b=s.battle
  const intent={advance:'Advance · gains 1 point',guard:'Guard · resists attack',strike:'Strike · 28 hull at risk'}[b.intent]
  const danger=b.theirs===2&&b.intent==='advance'
  const desc=danger?(b.pending?'Commit to deny match point.':b.ammo&&b.focus?'Torpedo spends 1 focus to stop the advance. Ties favor the enemy.':'No counter left. Enemy wins ties.'):b.pending?b.intent==='guard'?(b.focus?'Commit costs 1 focus.':'No focus. Guard blocks the hit.'):'Commit for 2 damage.':b.intent==='strike'?'Brace blocks damage and restores focus.':'Press scores 1. A torpedo needs two watches.'
  return {
    status:'Strength '+b.strength+' · '+clock(b.due-s.time),
    score:'Sable '+b.ours+'  /  '+b.rival+' '+b.theirs+'   ·   First to 3',
    text:inside(s)?b.rival+' · '+intent+'. '+desc+(b.pending?' Changing orders forfeits the attack.':''):
      'Enter the gold circle and stop inside. Orders resolve at '+clock(b.due)+'. Outside, '+b.rival+' scores.',
    supply:b.ammo+' left · '+b.focus+' focus'
  }
}
