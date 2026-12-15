// Recheck objective variety without making any player interventions.
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
const mode=process.argv[2]||'ocean'
const openings={}
for(let seed=1;seed<=96;seed++){
  const s=startEncounter(seed,false,0,true,mode)
  const name=s.battle.duty?.mode??s.contacts.find(v=>v.id===s.battle.assigned)?.name??'Unknown'
  const group=openings[name]??={starts:0,ongoingAt180:0}
  group.starts++
  while(!s.result&&s.time<180)step(s)
  if(!s.result)group.ongoingAt180++
}
console.log(JSON.stringify({departure:mode,mode:'Open ocean, manual start, no input',seeds:[1,96],openings},null,2))
