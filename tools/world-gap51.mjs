// From repo root, run node tools/world-gap51.mjs > docs/evidence/gap51/world-gap.json
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'

const crossing=process.argv.includes('--crossing')
const outer=process.argv.includes('--outer')
const weather={},jobs={},endTimes=[]
let own=Infinity,traffic=Infinity,pair=Infinity,full=0
for(let seed=0;seed<128;seed++){
  const s=startEncounter(seed,outer,0,true,crossing?'crossing':'ocean')
  const b=s.battle,group=b.convoy,seen=new Set()
  weather[b.weather]=(weather[b.weather]??0)+1
  while(!s.result&&s.time<s.deadline){
    step(s)
    for(const v of group.members){
      seen.add(v.job)
      own=Math.min(own,Math.hypot(v.x-s.x,v.y-s.y))
      for(const p of s.contacts)if(p.kind==='ship'&&p.loss!==2)
        traffic=Math.min(traffic,Math.hypot(v.x-p.x,v.y-p.y))
      for(const p of group.members)if(p!==v)
        pair=Math.min(pair,Math.hypot(v.x-p.x,v.y-p.y))
    }
  }
  endTimes.push(s.time)
  if(s.time===s.deadline)full++
  for(const j of seen)jobs[j]=(jobs[j]??0)+1
}
console.log(JSON.stringify({
  scenario:(crossing?'Convoy crossing':'Open ocean')+', '+(outer?'Outer reach':'main passage')+', standard crew, planned, no input',
  seeds:[0,127],runs:endTimes.length,
  samples:'After every simulation step, including the terminal tick. No sample at time zero.',
  weather,runsWithJob:jobs,runsReachingDeadline:full,
  endTimeSeconds:{min:Math.min(...endTimes),max:Math.max(...endTimes)},
  minimumCentreDistanceMetres:{convoyToSable:own,convoyToShipContactsExcludingLost:traffic,betweenConvoyMembers:pair}
},null,2))
