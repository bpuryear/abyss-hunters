// Reproduce the historical day-one scale baseline with a fresh campaign per job.
// Opening distances include all starts. Elapsed time and path condition on victory.
import {newTheatre} from '../breakwater.js'
import {fleets} from '../regions.js'
import {sortie,order,step} from '../sim.js'

const samples=new Map()
function record(metric,value){
  if(!samples.has(metric))samples.set(metric,[])
  samples.get(metric).push(value)
}

for(let region=0;region<4;region++){
  const length=fleets[region][3].length
  for(let job=0;job<3;job++)for(let seed=301;seed<=324;seed++){
    const s=sortie(newTheatre(seed,region),job)
    const distance=p=>Math.hypot(p.x-s.x,p.y-s.y)
    for(const [label,g] of [['Primary',s.goal],['Alternate',s.battle.traffic.alternate]]){
      const d=distance(g)
      record(label+' center (m)',d)
      record(label+' center (hulls)',d/length)
      record(label+' edge (m)',d-g.radius)
    }
    for(const c of s.contacts){
      const label=c.id.startsWith('P')?'Transit':c.id
      record(label+' at start (m)',distance(c))
    }
    order(s,'speed',16)
    order(s,'guide')
    let path=0
    while(!s.result){
      if(!s.battle.secured)order(s,'fire')
      const {x,y}=s
      step(s)
      path+=distance({x,y})
    }
    if(s.result==='win'){
      record('Duration (s)',s.time)
      record('Track (m)',path)
      record('Track (hulls)',path/length)
    }
  }
}

// Report the middle-pair mean and the original sweep's upper middle sample.
console.table(Array.from(samples,([metric,values])=>{
  values.sort((a,b)=>a-b)
  const n=values.length
  const upper=values[Math.floor(n/2)]
  const median=(values[Math.floor((n-1)/2)]+upper)/2
  const round=x=>Number(x.toFixed(3))
  return {metric,n,min:round(values[0]),median:round(median),upper:round(upper),max:round(values.at(-1))}
}))
