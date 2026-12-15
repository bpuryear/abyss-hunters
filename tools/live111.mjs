// Full simulation. Measure uninterrupted occupancy separately from the
// assignment, without changing boat condition, the clock, or the result.
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {blocked} from '../traffic.js'
import {escortAt} from '../crossing.js'

const manage=process.argv.includes('--crew')
function advance(s){
  const underway=s.repairing
  step(s)
  respond(s)
  if(!manage||s.result)return
  if(underway&&!s.repairing)order(s,'speed',16)
  if(s.battle.lastOwn===s.time&&s.repairs&&s.time+60<s.deadline)order(s,'repair')
}
function leg(s,change){
  const refused=change&&!order(s,'divert')
  let changedAt=change&&!refused?s.time:null
  let consecutive=0,first,finish
  const b=s.battle
  while(!s.result){
    if(refused&&!changedAt&&!s.repairing&&order(s,'divert'))changedAt=s.time
    advance(s)
    const g=s.goal
    const inside=Math.hypot(s.x-g.x,s.y-g.y)<=g.radius
    if(inside)first??=s.time
    consecutive=inside&&!blocked(s)&&!escortAt(s,b.traffic.diverted?'alternate':'main')?consecutive+1:0
    if(consecutive>=g.hold)finish??=s.time
  }
  return {refused,changedAt,first,finish:finish??null,end:s.time,result:s.result}
}
const runs=[]
let north=0
for(let seed=1;seed<=96;seed++){
  const outer=startEncounter(seed,false,0,true,'ocean111').goal.hold!==12
  if(!outer)north++
  const s=startEncounter(seed,outer,0,true,'ocean111','auto')
  while(!s.battle.transfer&&!s.result){advance(s)}
  if(!s.battle.transfer)continue
  const time=s.time
  const stay=leg(structuredClone(s),false)
  const change=leg(s,true)
  runs.push({seed,outer,time,stay,change})
}
const count=f=>runs.filter(f).length
console.log(JSON.stringify({
  crew:manage?'Request repairs on each incident while kits and 60 seconds remain. Reset speed to 16 after work. Record if diversion was refused.':'No intervention.',
  method:'Open ocean 111. Seeds 1–96, Auto toward the initially staffed route. Fork the live simulation on pilot transfer. Compare continued passage with diversion when repairs permit. Run to the end with no assignment actions. Finish measures physical time in a clear circle only. Includes simulated delays, boat condition and all traffic. All times in seconds.',
  north,outer:96-north,transfers:runs.length,
  stayOnly:count(r=>r.stay.finish&&!r.change.finish),changeOnly:count(r=>!r.stay.finish&&r.change.finish),
  neither:count(r=>!r.stay.finish&&!r.change.finish),both:count(r=>r.stay.finish&&r.change.finish),
  wins:runs.flatMap(r=>[r.stay,r.change]).filter(r=>r.result==='win').length,runs
},null,2))
