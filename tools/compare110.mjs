// Run node tools/compare110.mjs to compare the same civilian departure under two pilot appointments.
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {moveConvoy} from '../convoy.js'
import {scheduledTraffic} from '../bluewater.js'

const end=1320,hold=12
function intervals(bits){
  const spans=[]
  for(let t=1;t<bits.length;t++)if(bits[t]){
    if(!bits[t-1])spans.push([t,t])
    else spans.at(-1)[1]=t
  }
  return spans
}

function sail(b,pilotAt){
  const g=structuredClone(b.convoy),gate=b.traffic.alternate
  g.pilotAt=pilotAt
  const occupied=new Uint8Array(end+1),free=new Uint8Array(end-hold+2)
  const entrants=new Set()
  let spacing=Infinity,clear=0
  for(let t=1;t<=end;t++){
    moveConvoy(g,t,scheduledTraffic(b.traffic,t))
    for(const [i,v] of g.members.entries()){
      for(let j=0;j<i;j++){
        const other=g.members[j]
        spacing=Math.min(spacing,Math.hypot(v.x-other.x,v.y-other.y))
      }
      if(Math.hypot(v.x-gate.x,v.y-gate.y)<=gate.radius){
        occupied[t]=1
        entrants.add(v.name)
      }
    }
    clear=occupied[t]?0:clear+1
    if(clear>=hold)free[t-hold+1]=1
  }
  const spans=intervals(occupied)
  return {free,summary:{pilotAt,arrivedAt:g.arrivedAt,splitAt:g.splitAt||null,first:spans[0]?.[0]??null,last:spans.at(-1)?.[1]??null,
    occupied:spans,entrants:[...entrants],minSpacingMetres:Math.floor(spacing*10)/10,possibleStarts:free.reduce((a,b)=>a+b,0)}}
}
function compare(seed){
  const {battle:b}=startEncounter(seed,false,0,true,'ocean110')
  assert.ok(b.civilianCrossing&&Number.isFinite(b.convoy.pilotAt),'Expected ocean110 pilot crossing')
  const original=structuredClone(b.convoy)
  const a=sail(b,660),z=sail(b,1020)
  assert.deepEqual(original,b.convoy)
  const early=a.summary,late=z.summary
  const shift=key=>early[key]==null||late[key]==null?null:early[key]-late[key]
  return {seed,service:b.convoy.service,originalPilot:b.convoy.pilotAt,early,late,
    firstShift:shift('first'),lastShift:shift('last'),
    occupancyChanged:JSON.stringify(early.occupied)!==JSON.stringify(late.occupied),
    onlyEarly:intervals(a.free.map((bit,t)=>bit&&!z.free[t])),
    onlyLate:intervals(z.free.map((bit,t)=>bit&&!a.free[t]))}
}
function stats(rows){
  const count=fn=>rows.filter(fn).length
  return {cases:rows.length,earlySplit:count(r=>r.early.splitAt),lateSplit:count(r=>r.late.splitAt),
    earlyOccupied:count(r=>r.early.first),lateOccupied:count(r=>r.late.first),
    changed:count(r=>r.occupancyChanged),earlyLaterArrival:count(r=>r.firstShift>0),
    earlySoonerArrival:count(r=>r.firstShift<0),uniqueEarlyStarts:count(r=>r.onlyEarly.length),
    uniqueLateStarts:count(r=>r.onlyLate.length),bothDirections:count(r=>r.onlyEarly.length&&r.onlyLate.length),
    minSpacingMetres:rows.length?Math.min(...rows.flatMap(r=>[r.early.minSpacingMetres,r.late.minSpacingMetres])):null}
}
const rows=Array.from({length:96},(_,i)=>compare(i+1))
const showcase=compare(1987)
console.log(JSON.stringify({method:'Cloned civilian formation, pilotAt 660 vs 1020. One tick per second from 1 through 1320 using scheduledTraffic. Occupancy measures any convoy centre inside Outer after movement. Inclusive intervals. onlyEarly and onlyLate give start seconds with 12 consecutive clear samples unique to that appointment. Shifts are early minus late. Spacing is minimum pairwise centre distance between convoy members, rounded down to 0.1 m. No player voyage, other traffic, mission rules or collision model. Quiet means no scheduled breakdown. Seed 1987 excluded from totals.',
  all:stats(rows),quiet:stats(rows.filter(r=>!r.service)),breakdown:stats(rows.filter(r=>r.service)),showcase,rows},null,2))
