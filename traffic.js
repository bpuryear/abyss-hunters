import {unlocked} from './withdrawal.js'
import {voyageInfo} from './voyage.js'
import {pilotGate} from './weather.js'
// Only the main lane has a published traffic schedule.
import {fleets} from './regions.js'

export function primaryGate(i,seed,weather){
  const goal={name:['East exit','West sound','South channel'][i],
    x:[540,-1200,920][i],y:[1380,630,-960][i]+seed%220,radius:330,hold:12}
  return weather?pilotGate(goal,weather):goal
}
// The next scheduled vessel crosses five minutes after the first.
// Local patrol clocks start on arrival, whichever route was taken.
export function schedule(c,index,route=c.voyage?.route){
  if(c.region===undefined)return
  const next=route==='tender'
  const scheduled=5+(c.seed+c.turn+index*2+Number(next))%5
  // In Fleet clash the capital ship is already in the battle roster.
  const slot=c.fleetClash&&scheduled===6?5:scheduled
  const ship=fleets[c.region][slot]
  const roll=Math.imul(c.seed+97*c.turn+index*139,2654435761)>>>0
  let closes=85+roll%126
  if(next){
    const {directAt,tenderAt}=voyageInfo(c,c.voyage)
    closes+=300+directAt-tenderAt
  }
  const opens=closes+55+Math.round(ship.length*.19)
  return {slot,closes,opens}
}
export function setTraffic(s){
  const b=s.battle,plan=schedule(b.c,b.index)
  if(!plan)return
  const ship=fleets[b.c.region][plan.slot]
  // Keep each anchorage in a recognizable area but vary the leg by day.
  const tide=((s.seed%7)-3)*42
  const alternate={name:['West exit','North road','East road'][b.index],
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
export function convoyAtOuter(s){
  const b=s.battle
  if(!b?.civilianCrossing)return
  const gate=b.traffic.alternate
  return b.convoy.members.find(v=>Math.hypot(v.x-gate.x,v.y-gate.y)<=gate.radius)
}
export function blocked(s){
  const t=s.battle?.traffic
  return t?.diverted?!!convoyAtOuter(s):occupied(t,s.time)
}
export function switchRoute(s){
  const b=s.battle,t=b.traffic
  // The order can clear a hold between two one-second review samples.
  if(s.single&&b.plan.seconds)b.holdResetAt=s.time
  t.diverted=!t.diverted
  s.goal={...(t.diverted?t.alternate:t.main)}
  b.plan.stops=[{...s.goal}]
  b.plan.seconds=0
  s.progress=unlocked(b) ? .5 : 0
  b.guided=false
}

// Share the actual patrol track across the transition between clocks.
export function passageTraffic(c,v,info=voyageInfo(c,v)){
  const seed=(c.seed+Math.imul(c.turn,713)+v.job*197)>>>0
  const main=primaryGate(v.job,seed,info.weather)
  return ['direct','tender'].map(route=>{
    const plan=schedule(c,v.job,route)
    const ship={heading:v.job===2?180:90,route,slot:plan.slot}
    moveTransit(ship,{...plan,main},v.elapsed-(route==='direct'?info.directAt:info.tenderAt))
    return ship
  })
}

// Project a continuous hold, including the arrival tick. A closure that
// begins exactly one tick after completion leaves the passage clear.
export function transitConflict(s,arrival){
  const {traffic:t,plan}=s.battle
  if(!arrival||!t||t.diverted)return
  const entry=s.time+arrival
  if(entry>=t.opens)return
  if(entry>=t.closes)return 'Transit at entry'
  const remaining=s.goal.hold-(plan.seconds||0)
  if(entry+remaining>t.closes)return 'Transit during hold'
}

// Track the ship that reported engine trouble. Proximity never implies closure.
export function bergenGap(s){
  if(!s.battle?.civilianCrossing)return Infinity
  const gate=s.battle.traffic.alternate
  const ship=s.battle.convoy.members.find(v=>v.id==='G2')
  return Math.hypot(ship.x-gate.x,ship.y-gate.y)-gate.radius
}
export const bergenNear=s=>bergenGap(s)<=1800
