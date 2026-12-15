import {forecast} from './sim.js'
import {waterColumn} from './pressure.js'

// Keep the profile on the same projected course as the chart. Snapshot
// scalar values only, since forecast advances one boat through every tick.
export function depthAhead(s){
  if(s.battle?.relief164===undefined)return []
  const samples=[]
  function sampleBoat(t,boat){
    const {depth,x,y,battle}=boat
    const {floor,clearance,limit}=waterColumn(boat)
    samples.push({t,depth,floor,clearance,limit,
      grounded:!!battle.pressure?.grounded,coastStop:!!battle.coastStop,x,y})
  }
  sampleBoat(0,s)
  forecast(s,false,undefined,undefined,undefined,sampleBoat,360)
  return samples
}
