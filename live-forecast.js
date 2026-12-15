import {forecast} from './sim.js'

// Live chart only. Explicit passage comparisons still use the full patrol.
export function liveForecast(s){
  if(!s.battle?.patrol204||s.deadline-s.time<=600)return forecast(s)
  const projection=forecast(s,false,undefined,undefined,undefined,undefined,600)
  projection.until=s.time+600
  return projection
}
