import {regions} from './regions.js'
import {sectors} from './front.js'
import {routeCard} from './routecard.js'

const two=n=>String(n).padStart(2,'0')
export const clock=n=>two(Math.floor(n/60))+':'+two(n%60)
export const missionName=s=>s.single?'Single battle · '+regions[s.battle?.relief164??2].name:s.battle?.assigned?'Breakwater · '+s.battle.rival:s.battle?sectors[s.battle.index]+' Sound':s.operation?'Sound Passage':'Glass Tide'

// All readable route information comes from the signed orders, never world.vessels.
export function passageBrief(s){
  const op=s.operation
  const pilot=op.prior.rescued
    ? 'Among the six you brought home was Runa’s pilot, Liv Eide. With her notes, each check takes 45 seconds.'
    : 'Runa’s recorder survived, but her pilot is unavailable. Allow one minute for each check.'
  const route=[{x:0,y:0,name:'Sable'},...op.gates]
  return `<div class="dispatch"><div class="dispatch-line">NORTH ATLANTIC <span>18 OCT 1987</span></div>
    <p>Runa’s log shows the channel has shifted. The passenger ferry <em>Orla</em> is already at sea. Check both buoys before she arrives, then meet her in the channel.</p>
    <div class="route">${routeCard(route)}</div>
    <p>${pilot}</p>
    <p><strong>At each buoy</strong> hold 8–12 kn at 15–25 m inside the circle. Allow 1.1 km to slow down. Stay at the same depth when you meet Orla.</p>
  </div>`
}
export function dockOrders(rush,yard){
  function choice(s,description){
    const op=s.operation
    return `<button class="departure" data-act="${op.refit}">
      <strong>${description}</strong>
      <span>${s.hull<50?"Critical hull":s.hull<100?"Damaged hull":"Sound hull"} · ${s.repairs} repair${s.repairs===1?"":"s"}</span>
      <span>West buoy by ${clock(op.gates[0].by)}</span>
    </button>`
  }
  return passageBrief(rush)+`<div class="dispatch-line">DEPARTURE <span>Yard time costs 2 min</span></div>
    <div class="departures">${choice(rush,"Sail now")}${choice(yard,"Refit in port")}</div>`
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
  const urgent=left<(eta||0)+hold-seconds
  return {text:'Orla arrives in '+clock(left),urgent}
}
