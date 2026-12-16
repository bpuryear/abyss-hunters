import {regions} from './regions.js'
import {sectors} from './front.js'
import {routeCard} from './routecard.js'

const two=n=>String(n).padStart(2,'0')
export const clock=n=>two(Math.floor(n/60))+':'+two(n%60)
export const missionName=s=>s.single?'Single battle · '+regions[s.battle?.relief164??2].name:s.battle?.assigned?'Breakwater · '+s.battle.rival:s.battle?sectors[s.battle.index]+' Sound':s.operation?'Sound Passage':'Glass Tide'

// All readable route information comes from the signed orders, never world.vessels.
const passageDate='<div class="dispatch-line">NORTH ATLANTIC <span>18 OCT 1987</span></div>'
export function passageBrief(s,inPort=false){
  const op=s.operation
  const pilot=op.prior.rescued
    ? 'Among the six you brought home was Runa’s pilot, Liv Eide. With her notes, each check takes 45 seconds.'
    : 'Runa’s recorder survived, but her pilot is unavailable. Allow one minute for each check.'
  const route=[{x:0,y:0,name:'Sable'},...op.gates]
  return `<div class="dispatch">${inPort?'':passageDate}
    <p>Runa’s log shows the channel has shifted. The passenger ferry <em>Orla</em> is already at sea. Check both buoys before she arrives, then meet her in the channel.</p>
    <div class="route">${routeCard(route)}</div>
    <p>${pilot}</p>
    <p><strong>At each buoy</strong> hold 8–12 kn at 15–25 m inside the circle. Allow 1.1 km to slow down. Stay at the same depth when you meet Orla.</p>
  </div>`
}
export function hullPercent(hull){
  if(hull===0)return '0%'
  if(hull<0.01)return '&lt;0.01%'
  return Math.floor(hull*100)/100+'%'
}
export function dockOrders(rush,yard){
  const cost=rush.operation.gates[0].by-yard.operation.gates[0].by
  const hull=s=>{
    const state=s.hull===100?'Sound':s.hull<50?'Critical':'Damaged'
    return `<b>${hullPercent(s.hull)}</b><br>${state}`
  }
  const row=(label,value)=>`<tr><th scope="row">${label}</th><td>${value(rush)}</td><td>${value(yard)}</td></tr>`
  return `${passageDate}<div class="soundPort">
    ${passageBrief(rush,true)}
    <section aria-label="Departure options">
      <table>
        <caption>Port service</caption>
        <thead><tr><th scope="col">Sable</th>
          <th scope="col"><label><input type="radio" name="service" value="rush" checked>Leave now</label></th>
          <th scope="col"><label><input type="radio" name="service" value="yard">Refit</label></th>
        </tr></thead>
        <tbody>
          ${row('Hull',hull)}
          ${row('Repair kits',s=>s.repairs)}
          ${row('In port',s=>s===rush?'None':clock(cost))}
          ${rush.operation.gates.map((gate,i)=>row(gate.name,s=>clock(s.operation.gates[i].by))).join('')}
        </tbody>
      </table>
      <p>Finish each check before Orla reaches the buoy. Refit gives her a ${cost/60}-minute lead at both buoys.</p>
      <p>Meet Orla before <b>${clock(rush.deadline)}</b> on either sailing.</p>
      <button id="confirmService" data-act="rush">Sail now</button>
    </section>
  </div>`
}
export function gateOrders(s,remaining){
  const {hold,seconds,leg}=s.operation
  if(leg>=2)return 'Meet Orla at 15–25 m. Her position changes as she sails. Correct your course as needed.'
  if(remaining>0&&Math.hypot(s.goal.x-s.x,s.goal.y-s.y)>1100)
    return (s.targetDepth<15||s.targetDepth>22?'Set depth 20 m. ':'')+
      (s.targetSpeed<18?'Increase speed to 20 kn for '+s.goal.name+'. ':'Reach '+s.goal.name+' ahead of Orla. ')+
      'Slow to 10 kn at 1.1 km.'
  if(s.targetSpeed<8||s.targetSpeed>12||s.targetDepth<15||s.targetDepth>25)
    return 'Order 10 kn and 20 m. Stay inside the buoy circle for '+(hold-seconds)+' s.'
  if(remaining>0)return 'Enter the circle at 8–12 kn and 15–25 m. Hold for '+(hold-seconds)+' s.'
  return 'Keep 8–12 kn and 15–25 m inside the circle. '+(hold-seconds)+' s remaining.'
}
export function schedule(s,eta){
  const {leg,gates,hold,seconds}=s.operation
  if(leg>=2)return {text:'Meet Orla by '+clock(s.deadline),urgent:false}
  const left=Math.max(0,gates[leg].by-s.time)
  // Orla arrives before survey credit on the same tick. A boat still
  // travelling can earn the first second on its entry tick.
  const inside=Math.hypot(s.x-s.goal.x,s.y-s.goal.y)<=s.goal.radius
  if(inside&&left<=hold-seconds)return {text:'Too late · Orla in '+clock(left),urgent:true}
  return {text:'Orla arrives in '+clock(left),urgent:left<(eta||0)+hold-seconds}
}

// A checkpoint from the other sailing can share the same series and clock.
export function previousPassage(s,prior){
  if(s.result!=='loss'||!prior||prior.result||prior.battle||prior.seed!==s.seed||
    prior.time>=s.time||!!s.operation!==!!prior.operation)return false
  if(!s.operation)return true
  return s.operation.refit===prior.operation.refit&&
    ['seed','time','rescued','hull','repairs'].every(k=>s.operation.prior[k]===prior.operation.prior[k])
}

export function passageResult(s,condition){
  const won=s.result==='win',op=s.operation
  const immediate=op?.refit==='rush'
  const initialHull=immediate?op.prior.hull:100
  const kits=immediate?op.prior.repairs:op?3:2
  const facts=op?[
    ['Buoys marked',op.leg+' of 2'],
    ['Orla',won?'Escorted':'No escort'],
    ['Departure',op.refit==='yard'?'After refit':'Immediate'],
    ['Runa pilot notes',op.prior.rescued?'Available':'Unavailable'],
    op.leg<2?[op.leg?'East check':'West check',op.seconds+' of '+op.hold+' s']:
      ['Required per buoy',op.hold+' s']
  ]:[
    ['Recorder',won?'Delivered':s.phase==='escape'?'Recovered · undelivered':'Unrecovered'],
    ['Runa crew',s.rescued?(won?'6 returned safely':'6 taken aboard · return unconfirmed'):s.rescue?'No transfer':'No report'],
    ...(won?[['Next patrol','Sound Passage'],['Required per buoy',s.rescued?'45 s':'60 s']]:[])
  ]
  return resultSheet(missionName(s)+' · Series '+s.seed,[
    ['Time at sea',clock(s.time)],
    ['Hull',hullPercent(initialHull)+' → '+hullPercent(s.hull)],
    ['Sable',condition],
    ['Repair kits used',kits-s.repairs+' · '+s.repairs+' left']
  ],facts)
}

export function resultSheet(meta,cost,facts,heading='Confirmed'){
  const rows=items=>items.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')
  return `<div class="resultMeta">${meta}</div>
    <p id="reason"></p>
    <div class="passageColumns">
      <section><h3>Patrol cost</h3><dl>${rows(cost)}</dl></section>
      <section id="confirmed"><h3>${heading}</h3><dl>${rows(facts)}</dl></section>
    </div>`
}
