import {campaignClosure} from './captain-calendar.js'
import {watchView} from './watch-view.js'
import {unlocked} from './withdrawal.js'
import {forecast} from './sim.js'
import {forecastTraffic} from './bluewater.js'
import {moveConvoy} from './convoy.js'
import {bergenNear,convoyAtOuter} from './traffic.js'

// Next event can resume planning once the last active delay has ended.
// Check the public jobs on each tick without running the route projection.
function interrupted(v){
  return v.job==='Port hold'||v.job==='Yielding'||v.job==='Engine trouble'||v.job==='Matching pace'
}

export function yieldNearOuter(s){
  if(!bergenNear(s))return
  return s.battle.convoy.members.find(v=>v.job==='Yielding')?.name
}

export function resumedOutlook(s,previous){
  if(!previous||!bergenNear(s)||s.battle.convoy.members.some(interrupted))return
  return previous+' finished yielding · Compare exits'
}

// Continue the charted lanes and normal station keeping from public poses.
// Do not copy the seed, service clock, history, or other vessels into the
// outlook. A current interruption has no reliable end time.
export function civilianWindow(s){
  const {convoy,traffic}=s.battle
  if(!bergenNear(s)&&!convoyAtOuter(s))return
  const gate=traffic.alternate
  const members=convoy.members.map(({id,name,kind,x,y,heading,speed,job})=>({id,name,kind,x,y,heading,speed,job}))
  if(members.some(interrupted))return {uncertain:true}
  const group={splitAt:convoy.splitAt,front:convoy.front,west:convoy.west,north:convoy.north,members,delay:0,service:0,outlook:true}
  const trafficAt=forecastTraffic(traffic,group)
  // The chart publishes the surface current. Project the same lane
  // correction and drift without sharing any mutable live motion state.
  if(convoy.flow)group.flow={x:convoy.flow.x,y:convoy.flow.y}
  // The posted tug schedule is public. Keep the projection independent of
  // both live job history and the original port closure draw.
  if(convoy.shuttle207){
    group.shuttle207=true
    if(convoy.terminal)group.terminal=convoy.terminal
    if(convoy.shuttle)group.shuttle={...convoy.shuttle}
    if(convoy.cargoPending)group.cargoPending=true
  }
  const windows=[]
  let active,delay
  for(let t=s.time;t<=s.deadline;t++){
    if(t>s.time)moveConvoy(group,t,trafficAt(t))
    if(!delay){
      const ship=members.find(v=>v.job==='Yielding')
      if(ship)delay={name:ship.name,start:t}
    }
    const occupied=members.some(v=>Math.hypot(v.x-gate.x,v.y-gate.y)<=gate.radius)
    if(occupied&&!active){
      active={start:t,end:s.deadline+1,source:'Convoy'}
      windows.push(active)
    }else if(!occupied&&active){
      active.end=t
      active=null
    }
    // A waiting ship can drift back across the edge on an adverse current.
    if(group.shuttle207)continue
    if(group.flow?members.every(v=>v.job==='At anchor'&&!v.speed):
      members.every(v=>v.y>gate.y+gate.radius))break
  }
  return {windows,delay}
}

export function passageWindows(s){
  const {traffic:t,sweep,blockedLane}=watchView(s).battle
  const outer=t.diverted
  const lane=outer?'alternate':'main'
  const estimate=outer&&s.battle.civilianCrossing?civilianWindow(s):undefined
  const windows=estimate?.windows??[]
  const closure=campaignClosure(s,outer)
  if(closure)windows.push(closure)
  if(!outer&&t.opens>s.time)windows.push({start:t.closes,end:t.opens,source:'Transit'})
  if(sweep&&!sweep.done&&sweep.clear>s.time&&sweep.lane===lane)
    windows.push({start:sweep.enter,end:sweep.clear,source:'Tern'})
  const convoyUnknown=outer&&!!s.battle.civilianCrossing&&!estimate?.windows
  return {windows,outer,delay:estimate?.delay,convoyUnknown,unknown:blockedLane===lane||convoyUnknown}
}

// Count the same post-helm ticks as the passage rule. This tests physical
// opportunity only. The remaining objective and survival are separate.
export function holdWindow(s,visits,{windows}){
  let held=unlocked(s.battle)?s.battle.plan.seconds:0
  for(let i=1;i<visits.length;i++){
    const time=s.time+i
    if(!visits[i]||windows.some(w=>time>=w.start&&time<w.end))held=0
    else if(++held===s.goal.hold)return time
  }
}

export function projectHold(s,schedule,restartSpeed,resumeAt){
  const visits=new Uint8Array(s.deadline-s.time+1)
  const projection=forecast(s,false,(t,x,y)=>{
    visits[t]=Math.hypot(x-s.goal.x,y-s.goal.y)<=s.goal.radius
  },restartSpeed,resumeAt)
  const possible=holdWindow(s,visits,schedule)
  const finish=schedule.unknown?undefined:possible
  const noWindow=possible===undefined
  // Physical entry can precede W1. The general helm forecast deliberately
  // reports arrival after W1, but passage credit starts inside the circle.
  const first=visits.indexOf(1,1)
  const eta=first<0?undefined:first
  return {projection,finish,noWindow,eta,visits}
}
