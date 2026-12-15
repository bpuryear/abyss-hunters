// Pure simulation timing. Does not measure graphical frame rate.
import {startEncounter} from '../planner.js'
import {forecast} from '../sim.js'
import {performance} from 'node:perf_hooks'
import {cpus} from 'node:os'

const runs=[166,172].map(version=>({
  version,
  state:startEncounter(1987,false,0,true,'ocean'+version+'-2','manual'),
  times:[]
}))
const batch=5
for(let i=0;i<60;i++){
  for(const r of runs){
    const start=performance.now()
    for(let j=0;j<batch;j++)forecast(r.state)
    if(i>=10)r.times.push((performance.now()-start)/batch)
  }
  runs.reverse()
}
const results=runs.map(({version,times})=>{
  times.sort((a,b)=>a-b)
  return {version,medianMs:times[24],p95Ms:times[47]}
})
console.log(JSON.stringify({node:process.version,cpu:cpus()[0]?.model,seed:1987,batch,batches:50,results},null,2))
