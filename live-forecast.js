import {forecast} from './sim.js'

// Live chart only. Explicit passage comparisons still use the full patrol.
export function liveForecast(s){
  const limited=s.battle?.patrol204&&s.deadline-s.time>600
  const projection=course(s,limited?600:Infinity)
  if(limited)projection.until=s.time+600
  return projection
}

// Preview movement only. A clear course cannot promise traffic clearance.
export function stopHold(s){
  if(!s?.battle?.career?.war||!s.battle.plan.seconds||s.repairing||s.result)return ''
  const left=s.goal.hold-s.battle.plan.seconds
  if(left<=0||s.deadline-s.time<left)return ''
  const p=course({...s,targetSpeed:0},left,true)
  if(p.interruption||p.warning||p.points.at(-1)?.t!==left)return ''
  if(p.leavesIn)return 'Outside in '+p.leavesIn+' s'
  return p.clearance<1?'At edge':'≥'+Math.floor(p.clearance)+' m inside'
}

function course(s,horizon,measure=false){
  // Sample every projected tick. A crossing between five-second chart
  // marks can erase the whole hold, even on the final required tick.
  const holding=s.battle?.career?.war&&s.battle.plan.seconds>0
  const needed=holding?s.goal.hold-s.battle.plan.seconds:0
  let leavesIn,clearance=Infinity
  const check=holding?(t,x,y)=>{
    if(leavesIn||t>needed)return
    const margin=s.goal.radius-Math.hypot(x-s.goal.x,y-s.goal.y)
    if(margin<0)leavesIn=t
    else if(measure)clearance=Math.min(clearance,margin)
  }:undefined
  const projection=forecast(s,false,check,undefined,undefined,undefined,horizon)
  if(leavesIn)projection.leavesIn=leavesIn
  else if(measure)projection.clearance=clearance
  return projection
}
