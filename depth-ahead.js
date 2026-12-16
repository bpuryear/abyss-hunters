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
    // Sum the ground track, including drift and turns, before rounding.
    const prev=samples.at(-1)
    const trackMetres=prev?prev.trackMetres+Math.hypot(x-prev.x,y-prev.y):0
    samples.push({t,depth,floor,clearance,limit,trackMetres,
      grounded:!!battle.pressure?.grounded,coastStop:!!battle.coastStop,x,y})
  }
  sampleBoat(0,s)
  const {warning}=forecast(s,false,undefined,undefined,undefined,sampleBoat,360)
  if(s.damage?.startsWith('Storm damage'))samples[0].storm=true
  else if(warning?.name==='Storm damage'&&samples[warning.t])samples[warning.t].storm=true
  return samples
}
