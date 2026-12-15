// Counterfactual audit only. Timings here never enter a playable encounter or save.
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import {strict as assert} from 'node:assert'
const results=[]
for(const variant of ['current','short interruption','uninterrupted']){
  const paths={},times=[],gaps=[]
  for(let seed=0;seed<128;seed++){
    const s=startEncounter(seed,false,0,true,'ocean')
    const g=s.battle.convoy
    if(variant==='short interruption')g.service=20
    if(variant==='uninterrupted')g.delay=s.deadline+1
    let nearest=Infinity
    while(!s.result&&s.time<s.deadline){
      step(s)
      for(const ship of g.members){
        for(const gate of [s.battle.traffic.main,s.battle.traffic.alternate]){
          nearest=Math.min(nearest,Math.hypot(ship.x-gate.x,ship.y-gate.y)-gate.radius)
        }
      }
    }
    const path=g.members.map(v=>g.history[v.id].map(row=>row.job).join(' → ')).join(' / ')
    paths[path]=(paths[path]??0)+1
    times.push(s.time)
    gaps.push(nearest)
  }
  assert.ok(gaps.every(Number.isFinite))
  results.push({variant,paths,closestToPassageEdgeMetres:Math.round(Math.min(...gaps)),runsEnteringEitherPassage:gaps.filter(x=>x<=0).length,changedEndTimes:results.length?times.filter((t,i)=>t!==results[0].times[i]).length:0,times})
}
console.log(JSON.stringify({seeds:[0,127],policy:'Passive, standard crew, main passage, stop at encounter end',results:results.map(({times,...summary})=>summary)},null,2))
