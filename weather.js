import {regions} from './regions.js'

// Each five-day forecast is public and independent of the simulation RNG.
// The front can stall for a day before resuming its passage.
export function seaState(c,i,day=c.turn){
  const seed=(c.seed^Math.imul(c.region+1,0x85ebca6b))>>>0
  const mixed=Math.imul(seed^(seed>>>16),0x7feb352d)>>>0
  const spin=mixed&1?1:-1
  const stall=2+((mixed>>>17)%4)
  const phase=day-1-Number(day>=stall)
  const offset=((Math.imul(mixed,2654435761)>>>0)%3)
  return ['Calm','Settled','Gale'][(offset+6+phase+spin*i)%3]
}
export const pilotShift={Calm:-375,Settled:0,Gale:400}
export function pilotGate(g,state){
  const k=1+pilotShift[state]/Math.hypot(g.x,g.y)
  return {...g,x:Math.round(g.x*k),y:Math.round(g.y*k)}
}
export function weatherAt(c,state,time){
  const climate=regions[c.region].weather
  const swell=Math.sin(time/175)**2
  if(!state)return climate+.23*swell
  if(state==='Calm')return .06+.19*climate+.04*swell
  if(state==='Gale')return .81+.15*climate+.09*swell
  return .25+.48*climate+.13*swell
}
