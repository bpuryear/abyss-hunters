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

const durations=[60,120,180,210,240,270,300,360]

function evaluate(seed) {
  const north=startEncounter(seed,false,0,true,'ocean110','auto')
  const outer=startEncounter(seed,true,0,true,'ocean110','auto')
  const t=north.battle.traffic
  const transit={windows:[{start:t.closes,end:t.opens}]}
  const convoy=schedule(outer,outer.battle.convoy.pilotAt)
  function finish(s,schedule,speed,n,o){
    order(s,'speed',speed)
    const {traffic,plan}=s.battle
    traffic.main.hold=n
    traffic.alternate.hold=o
    s.goal.hold=plan.stops[0].hold=traffic.diverted?o:n
    return projectHold(s,schedule).finish??null
  }
  const rows=[]
  for(const speed of speeds){
    for(const duration of durations){
      if(speed!==16&&duration!==240)continue
      const northShort=finish(north,transit,speed,12,duration)
      const outerLong=finish(outer,convoy,speed,12,duration)
      const northLong=finish(north,transit,speed,duration,12)
      const outerShort=finish(outer,convoy,speed,duration,12)
      rows.push({seed,speed,duration,northShort,outerLong,northLong,outerShort})
    }
  }
  return rows
}
function count(routes,key1,key2){
  const first=routes.map(r=>r[key1]).filter(x=>x!==null)
  const second=routes.map(r=>r[key2]).filter(x=>x!==null)
  const both=routes.filter(r=>r[key1]!==null&&r[key2]!==null).length
  function median(times){
    if(!times.length)return null
    times.sort((a,b)=>a-b)
    return (times[Math.floor((times.length-1)/2)]+times[Math.floor(times.length/2)])/2
  }
  return {
    northOnly:first.length-both,outerOnly:second.length-both,
    both,neither:routes.length-first.length-second.length+both,
    northMedian:median(first),outerMedian:median(second)
  }
}
const reversal=r=>r.outerLong!==null&&r.northLong!==null&&
  r.northShort!==null&&r.outerShort!==null&&r.northShort<r.outerLong&&r.outerShort<r.northLong
const exclusiveFlip=r=>r.northShort!==null&&r.outerLong===null&&r.outerShort!==null&&r.northLong===null
const rows=seeds.flatMap(evaluate)
function summarize(speed,duration){
  const routes=rows.filter(r=>r.speed===speed&&r.duration===duration)
  return {speed,duration,
    shortNorth:count(routes,'northShort','outerLong'),
    shortOuter:count(routes,'northLong','outerShort'),
    strictReversals:routes.filter(reversal).length,
    exclusiveFlips:routes.filter(exclusiveFlip).length}
}
const main=r=>r.speed===16&&r.duration===240
const primary=rows.filter(main)
console.log(JSON.stringify({
  scenario:'Open ocean 110, standard watch, auto helm, 1320 s, 96 paired seeds (1–96). Seed 1987 excluded from counts.',
  definitions:{
    shortNorth:'North 12 s, Outer long. shortOuter swaps those orders. Every comparison uses the same seed, starting speed order, convoy appointment and transit schedule.',
    pass:'Consecutive unoccupied seconds inside the chosen gate, including the first clear tick. A null finish means unavailable.',
    timing:'Median finish in elapsed seconds among successful forecasts for that gate.',
    strictReversals:'Both routes pass on both orders, North finishes strictly sooner under shortNorth and Outer strictly sooner under shortOuter.',
    exclusiveFlips:'Only North passes under shortNorth and only Outer passes under shortOuter.'
  },
  limitations:'Civilian forecast with scheduled traffic and future service known. Excludes other vessels, remaining objectives, survival and replanning. Measures physical opportunity only.',
  baseline:summarize(16,240),
  examples:[evaluate(1987).find(main),primary.find(reversal),primary.find(exclusiveFlip)].filter(Boolean),
  speedSweep:speeds.map(speed=>summarize(speed,240)),
  durationSweep:durations.map(duration=>summarize(16,duration))
},null,2))
