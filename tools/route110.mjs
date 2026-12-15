import {startEncounter} from '../planner.js'
import {moveConvoy} from '../convoy.js'
import {scheduledTraffic} from '../bluewater.js'
import {projectHold} from '../passage-window.js'
import {convoyAtOuter} from '../traffic.js'
import {order} from '../sim.js'

const speeds = [14, 15, 16, 17, 18, 19, 20]
const seeds = Array.from({length:96}, (_,i)=>i+1)

function schedule(s,pilotAt) {
  const copy=structuredClone(s)
  const {convoy,traffic}=copy.battle
  convoy.pilotAt=pilotAt
  const windows=[]
  let inside=false
  for(let t=1;t<=s.deadline;t++){
    moveConvoy(convoy,t,scheduledTraffic(traffic,t))
    const now=!!convoyAtOuter(copy)
    if(now&&!inside)windows.push({start:t,end:s.deadline+1})
    else if(inside&&!now)windows.at(-1).end=t
    inside=now
  }
  return {windows,splitAt:convoy.splitAt??null}
}

function compare(seed) {
  const s=startEncounter(seed,true,0,true,'ocean110','auto')
  const early=schedule(s,660), late=schedule(s,1020)
  const routes=speeds.map(speed=>{
    order(s,'speed',speed)
    const a=projectHold(s,early), b=projectHold(s,late)
    return {speed,entry:a.eta??null,early:a.finish??null,late:b.finish??null}
  })
  return {seed,early,late,routes}
}

const results=seeds.map(compare)
const all=results.flatMap(result=>result.routes)
const both=r=>r.early!==null&&r.late!==null
const changed=r=>r.early!==r.late
function reversal({routes}){
  const viable=routes.filter(both)
  return viable.some(x=>viable.some(y=>x.early<y.early&&x.late>y.late))
}

console.log(JSON.stringify({
  scenario:'Open ocean 110, West exit, standard watch, auto helm, 1320 seconds, seeds 1–96. Seed 1987 excluded from counts.',
  definitions:{
    appointments:'early 660 s, late 1020 s. The two arms share the same departure and differ only in convoy.pilotAt.',
    windows:'Occupied intervals in elapsed seconds, start inclusive, end exclusive.',
    pass:'The boat can spend 12 consecutive unobstructed seconds inside West exit by the deadline. Finish is the twelfth such tick, null if unavailable.',
    reversal:'Two speeds both pass on both schedules. One finishes strictly sooner on early and strictly later on late. Ties are excluded.'
  },
  limitations:'Forecast uses civilian movement and scheduled traffic with future service known. Excludes other vessels, remaining objectives, survival and replanning. Measures physical opportunity, not mission success or what the player can know.',
  speeds,
  plans:all.length,
  changedPlans:all.filter(changed).length,
  affectedSeeds:results.filter(x=>x.routes.some(changed)).length,
  passChanges:all.filter(r=>(r.early===null)!==(r.late===null)).length,
  maxFinishShiftSeconds:Math.max(0,...all.filter(both).map(r=>Math.abs(r.early-r.late))),
  seedsWithRankingReversal:results.filter(reversal).length,
  examples:[results[0],compare(1987)]
},null,2))
