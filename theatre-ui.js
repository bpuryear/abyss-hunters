import {regions,vesselFor,periodOrder} from './regions.js'
import {roster,status,available} from './breakwater.js'
import {clock} from './operations.js'
import {hullState} from './campaign.js'

export const theatreOrders=`<p>Breakwater lasts five days. Complete three assignments in any order. Each patrol or refit takes one day. Losing Sable ends the operation.</p>
<p>Select a named unit on the chart or the unit list. External follows the selected unit. Each order is a fictional timed event. Switching the view leaves an existing order unchanged.</p>
<p>Complete the assigned objective and keep Sable inside the gold return circle for 12 seconds. A secondary assignment can be damaged, but only the assigned objective and the escort can be removed. The shore event is available on Dark Coast only.</p>
<p>Units left damaged return damaged. A refit restores Sable, but Kelda also restores enemy survivors while afloat. If the return window closes, the assignment must be repeated.</p>`

export function theatreSheet(c){
  const area=regions[c.region]
  const complete=c.fleet.slice(0,3).filter(v=>v===2).length
  const spare=6-c.turn-(3-complete)
  return `<div class="dispatch-line"><span>DAY ${c.turn} / 5  ·  ${complete} OF 3 COMPLETE</span><span>SABLE · ${hullState(c).toUpperCase()} · ${c.ammo} TORPEDOES · ${c.repairs} KITS</span></div>
  <p>${area?`<strong>${area.year} · ${area.name} · ${vesselFor(c,'Sable').name}</strong> &nbsp; `:''}${c.report}</p>
  ${c.result?`<h3>Operation ${c.result==='win'?'complete':'lost'}</h3><p>${c.reason}</p>`:'<p>Choose one assignment. Bring Sable back through the marked passage. Each patrol or refit costs a day.</p>'}
  ${c.journal.length?`<details class="daybook" ${c.result?'open':''}><summary>Patrol log · ${c.journal.length} days recorded</summary>
    ${c.journal.map((e,i)=>`<div>Day ${i+1} · ${e.job===-1?'Refit':roster[e.job].title+' · '+clock(e.time)+' · '+(e.won?'Complete':'Failed')}</div>`).join('')}</details>`:''}
  <section class="assignments">${roster.slice(0,3).map((v,i)=>`<button data-job="${i}" ${c.fleet[i]===2||c.result?'disabled':''}>
  <span>${area?i+1+' · ':''}${v.title}<small>${area?vesselFor(c,v.id).name:v.role} · ${v.name}</small></span>
  <span>${v.task}<small>${v.effect}</small></span>
  <b>${c.fleet[i]===2?'Clear':c.fleet[i]?'Damaged':'Sail'}</b></button>`).join('')}</section>
  <p><strong>Tern · ${['Patrolling','Damaged','Lost'][c.fleet[3]]}</strong> · ${c.fleet[3]===2?'The escort is out of the operation.':'The escort is an optional objective. Removing it reduces pressure on later patrols.'}</p>
  ${c.result?'':`<p>${c.fleet[1]===2?'Only Sable benefits from refitting.':'Refitting also lets Kelda restore damaged enemy ships.'}</p>`}
  <div class="ports">${area?'<button data-act="periods">Theatre chart</button>':''}${c.result?'':'<button data-act="refitTheatre">Refit · '+(spare?'1 day':'Defeat')+'</button>'}<button data-act="resetTheatre">New operation</button><button data-act="home">Title screen</button></div>`
}
export const currentUnit=s=>s.contacts.find(v=>v.id===s.battle.selected)
export const subjectName=(s,id)=>s.contacts.find(v=>v.id===id)?.name.split(' · ').at(-1)||'Sable'
export function renderUnits(s,focusId,$,act){
  const b=s.battle,selected=currentUnit(s)
  const assignment=roster[b.index]
  const task=b.secured?'Withdraw · '+s.goal.name+' · hold '+(s.goal.hold-b.plan.seconds)+' s.':assignment.task+'. Return via '+s.goal.name+'.'
  $('objective').textContent=task
  $('phase').textContent='Day '+b.c.turn+' / 5'
  $('liveLeg').querySelector('p').textContent=task
  $('progress').hidden=true
  $('count').textContent=b.secured?'Return ordered':b.rival+' assigned'
  const box=$('unitList')
  if([...box.children].map(x=>x.dataset.unit).join()!==s.contacts.map(v=>v.id).join()){
    box.replaceChildren(...s.contacts.map(v=>{
      const row=document.createElement('button')
      row.dataset.unit=v.id
      row.innerHTML='<strong></strong><span></span><small></small>'
      return row
    }))
  }
  s.contacts.forEach((v,i)=>{
    const row=box.children[i]
    row.firstElementChild.textContent=(b.assigned===v.id?'◆ ':'')+v.name
    row.children[1].textContent=vesselFor(b.c,v.id)?.name??v.role
    row.lastElementChild.textContent=status(v)
    row.setAttribute('aria-pressed',String(v.id===b.selected))
  })
  act('foeCam').textContent=selected.name
  act('foeCam').classList.toggle('active',focusId===selected.id)
  const button=act('fire')
  button.disabled=!available(s,selected)
  button.textContent=b.pending?subjectName(s,b.committed)+' · '+clock(b.pending-s.time):
    selected.loss===2?selected.name+' · '+status(selected):
    selected.kind==='site'?(b.index===2?periodOrder(b.c)+' · Skeld':'Dark Coast only'):
    !b.ammo?'Torpedoes depleted':button.disabled?'Secondary objective disabled':'Fire torpedo · '+selected.name+' · '+b.ammo+' left'
}
