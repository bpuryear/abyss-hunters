import {forecast} from './sim.js'

// Live chart only. Explicit passage comparisons still use the full patrol.
export function liveForecast(s){
  const limited=s.battle?.patrol204&&s.deadline-s.time>600
  // Sample every projected tick. A crossing between five-second chart
  // marks can erase the whole hold, even on the final required tick.
  const holding=s.battle?.career?.war&&s.battle.plan.seconds>0
  const needed=holding?s.goal.hold-s.battle.plan.seconds:0
  let leavesIn
  const check=holding?(t,x,y)=>{
    if(!leavesIn&&t<=needed&&Math.hypot(x-s.goal.x,y-s.goal.y)>s.goal.radius)leavesIn=t
  }:undefined
  const projection=forecast(s,false,check,undefined,undefined,undefined,limited?600:Infinity)
  if(limited)projection.until=s.time+600
  if(leavesIn)projection.leavesIn=leavesIn
  return projection
}
