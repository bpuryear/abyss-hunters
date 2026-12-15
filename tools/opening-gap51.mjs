import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
const runs=Array.from({length:96},(_,i)=>startEncounter(i+1,false,0,true,'ocean'))
const count=f=>new Set(runs.map(s=>JSON.stringify(f(s)))).size
const samples=[]
for(const t of [0,180]){
  for(const s of runs)while(s.time<t&&!s.result)step(s)
  samples.push({t,finished:runs.filter(s=>s.result).length,
    layouts:count(s=>s.contacts.map(v=>[v.x,v.y])),
    weather:count(s=>s.battle.weather),jobs:count(s=>s.battle.assigned),
    convoys:count(s=>s.battle.convoy.members.map(m=>m.name)),
    casts:[...new Set(runs.map(s=>s.contacts.map(v=>v.name+'_'+v.kind).join(',')))],
    full:runs.filter(s=>s.contacts.length&&s.contacts.every(v=>v.confidence===1)).length})
}
console.log(JSON.stringify({mode:'Open ocean, planned, standard supplies, no player input',seeds:[1,96],samples},null,2))
