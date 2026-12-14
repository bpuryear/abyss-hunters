import {pilotGate} from './weather.js'
// Public harbour schedule. Only the main lane has right-of-way traffic.
import {fleets} from './regions.js'

export function schedule(c,index){
  if(c.region===undefined)return
  const slot=5+(c.seed+c.turn+index*2)%5
  const ship=fleets[c.region][slot]
  const roll=Math.imul(c.seed+97*c.turn+index*139,2654435761)>>>0
  const closes=85+roll%126
  const opens=closes+55+Math.round(ship.length*.19)
  return {slot,closes,opens}
}
export function setTraffic(s){
  const b=s.battle,plan=schedule(b.c,b.index)
  if(!plan)return
  const ship=fleets[b.c.region][plan.slot]
  // Keep each anchorage in a recognizable area but vary the leg by day.
  const tide=((s.seed%7)-3)*42
  const alternate={name:['Outer reach','North road','East road'][b.index],
    x:[-375,-670,1670+tide][b.index],y:[1550+tide,1620+tide,-450][b.index],radius:290,hold:12}
  b.traffic={...plan,alternate:b.weather?pilotGate(alternate,b.weather):alternate,main:{...s.goal},diverted:false}
  b.version=b.weather?6:5
  const speed=660/(plan.opens-plan.closes)/.514444
  const track={id:'P'+plan.slot,name:'Transit',role:'Traffic',kind:ship.kind,
    heading:b.index===2?180:90,speed,depth:0,confidence:1,loss:0,hit:-100}
  moveTransit(track,b.traffic,0)
  s.contacts.push(track)
}
export function moveTransit(v,t,now){
  const offset=(now-t.closes)*660/(t.opens-t.closes)-330
  v.x=t.main.x+(v.heading===90?offset:0)
  v.y=t.main.y-(v.heading===180?offset:0)
}
export const occupied=(t,time)=>!!t&&time>=t.closes&&time<t.opens
export const blocked=s=>occupied(s.battle?.traffic,s.time)&&!s.battle.traffic.diverted
export function switchRoute(s){
  const b=s.battle,t=b.traffic
  t.diverted=!t.diverted
  s.goal={...(t.diverted?t.alternate:t.main)}
  b.plan.stops=[{...s.goal}]
  b.plan.seconds=0
  s.progress=b.secured ? .5 : 0
  b.guided=false
}
