// Separate the number of distinct assignments from geometric variation.
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
const output=[]
for(const mode of ['ocean','crossing']){
  const runs=Array.from({length:96},(_,i)=>startEncounter(i+1,mode==='crossing',0,true,mode))
  const count=f=>new Set(runs.map(s=>JSON.stringify(f(s)))).size
  for(const second of [0,180]){
    for(const s of runs)while(s.time<second&&!s.result)step(s)
    output.push({mode,second,runs:runs.length,ended:runs.filter(s=>s.result).length,
      assignments:count(s=>s.battle.assigned),convoyRosters:count(s=>s.battle.convoy.members.map(m=>m.name)),
      layouts:count(s=>s.contacts.map(v=>[v.x,v.y])),weather:count(s=>s.battle.weather)})
  }
}
console.log(JSON.stringify(output,null,2))
