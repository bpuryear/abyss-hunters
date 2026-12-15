import {clock} from './operations.js'
import {occupied} from './traffic.js'
import {supportState,workrooms} from './support.js'

// The input journal also contains rejected commands. Show standing orders
// from the reconstructed boat, never the last attempted button press.
export function resumeBrief(s){
  const b=s.battle
  if(!b?.survey164)return null
  const t=b.traffic
  const east=s.time<t.closes?'East closes in '+clock(t.closes-s.time):
    occupied(t,s.time)?'East reopens in '+clock(t.opens-s.time):'East open'
  const jobs=[]
  if(s.repairing)jobs.push('Repair '+s.repairing+'s · '+(b.repairResume?'16 kn queued':'Stay stopped'))
  else if(b.patch?.remaining)jobs.push('Patch '+b.patch.remaining+'s')
  else if(b.pumping)jobs.push('Pumps running')
  const i=b.support.active
  if(i>=0){
    const task=supportState(s,i)
    jobs.push(workrooms[i]+(task.blocked?' blocked':' '+task.remaining+'s'))
  }
  if(b.observation)jobs.push('Report in '+(b.observation.until-s.time)+'s')
  const heading=String(Math.round(s.targetHeading)%360).padStart(3,'0')
  return {
    orders:'Orders · '+heading+'° · Speed '+s.targetSpeed+' kn · Depth '+s.targetDepth+' m',
    status:jobs.slice(0,2).join(' · ')||s.goal.name+' selected · '+b.weather,
    window:east+' · Chart paused · Space to resume'
  }
}
