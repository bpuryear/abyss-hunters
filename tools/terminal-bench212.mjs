// From project root: node tools/terminal-bench212.mjs
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {startEncounter} from '../planner.js'
import {regions} from '../regions.js'
import {moveConvoy} from '../convoy.js'
import {scheduledTraffic} from '../bluewater.js'
import {berthCall,checkInLiners} from '../terminal.js'

// Keep actual check-in times and identifiers. Only the control arm removes
// the liners' demand for the north crew, before the tug can request service.
function noLinerWork(group,t){
  const previous=group.terminal?.calls??[]
  checkInLiners(group,t)
  const calls=group.terminal?.calls
  if(!calls||calls.length===previous.length)return
  group.terminal={calls:previous}
  for(const call of calls.slice(previous.length))berthCall(group,call.id,call.at,0)
}

function advance(run,t,traffic){
  const g=run.group,tug=g.members[2],x=tug.x,y=tug.y
  moveConvoy(g,t,traffic)
  const trip=g.shuttle
  if(!trip)return
  const delta=Math.hypot(tug.x-x,tug.y-y)
  assert.ok(delta<8,'discontinuous tug movement')
  if(trip.destination==='north'){
    run.south??=trip.alongside
    return
  }
  if(!trip.sailing){
    assert.equal(delta,0)
    assert.equal(tug.speed,0)
    return
  }
  if(!run.departed){
    assert.equal(trip.departure,t)
    assert.ok(delta>0&&tug.speed>0)
    run.departed=t
    run.due=trip.due
    run.cargo=!!trip.cargo
  }
  if(tug.y<=g.north+1950)run.crossed??=t
}

function pair(s){
  const {convoy,traffic}=s.battle
  const live={group:convoy},control={group:structuredClone(convoy)}
  let separation=0
  for(let t=1;t<=s.deadline;t++){
    const trafficNow=scheduledTraffic(traffic,t)
    noLinerWork(control.group,t)
    advance(live,t,trafficNow)
    advance(control,t,trafficNow)
    const a=live.group.members[2],b=control.group.members[2]
    const gap=Math.hypot(a.x-b.x,a.y-b.y)
    if(!live.departed&&!control.departed)assert.equal(gap,0)
    separation=Math.max(separation,gap)
    if(live.south&&control.south)break
  }
  const calls=convoy.terminal.calls
  for(const [i,call] of calls.entries()){
    assert.equal(call.start,Math.max(call.at,calls[i-1]?.end??call.at))
    assert.ok(call.end>call.start)
    if(call.id!=='G3')assert.equal(call.end-call.start,240)
  }
  const tug=calls.find(c=>c.id==='G3')
  assert.equal(tug.at,control.group.terminal.calls.find(c=>c.id==='G3').at)
  assert.equal(live.departed,Math.max(live.due,tug.end))
  assert.equal(live.due,control.due)
  assert.equal(control.departed,control.due)
  for(const run of [live,control])assert.ok(run.south>run.crossed&&run.crossed>run.departed)
  return {checkIn:tug.at,queue:tug.start-tug.at,due:live.due,
    departure:live.departed,delay:live.departed-control.departed,
    cargo:[live.cargo,control.cargo],crossing:[live.crossed,control.crossed],
    south:[live.south,control.south],maxGapM:Math.round(separation)}
}

const results=[]
for(const [index,region] of regions.entries()){
  const mode='ocean207-'+index,rows=[],excluded=[]
  for(let seed=1;seed<=12;seed++){
    const state=startEncounter(seed,false,0,true,mode,'manual')
    if(!state.battle.convoy.shuttle207){excluded.push(seed);continue}
    rows.push({seed,...pair(state)})
  }
  const affected=rows.filter(r=>r.delay>0)
  assert.ok(affected.some(r=>r.maxGapM>0&&r.crossing[0]>r.crossing[1]))
  const summary={pairs:rows.length,delayed:affected.length,maxDelay:Math.max(...rows.map(r=>r.delay))}
  console.log(mode,summary)
  results.push({mode,region:region.name,excluded,...summary,rows})
}
const output={
  method:'Seeds 1–12 per regional mode. Excluded starts have no shuttle. Same initial poses, exact one-second convoy steps and published transit samples through both first south arrivals. Control gives G1 and G2 zero service duration at physical check-in. Cargo consequences are retained. Includes no other live traffic or player inputs.',
  units:'Simulation seconds except maxGapM (peak horizontal tug separation, rounded metres). Pairs are [shared crew, control]. Crossing is first southbound passage of north origin + 1950 m, not exit occupancy. South is scheduled check-in after stopping. Delay is actual first movement difference.',
  scope:'Regions share a civilian lane. Repeated seeds across regions are not independent samples.',
  results
}
const dir=new URL('../docs/evidence/core212/',import.meta.url)
await mkdir(dir,{recursive:true})
await writeFile(new URL('traffic.json',dir),JSON.stringify(output,null,2)+'\n')
