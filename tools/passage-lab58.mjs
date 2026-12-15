// Offline civilian passage experiment. Hold route geometry fixed for each pair.
// This evaluates forecast costs, without replaying a full encounter.
import {startEncounter} from '../planner.js'
import {order,forecast} from '../sim.js'
import {newConvoy,moveConvoy} from '../convoy.js'
import {occupied} from '../traffic.js'
import assert from 'node:assert/strict'

function firstClear(arrival,gate,deadline,closed){
  if(!arrival)return deadline+1
  let held=0
  for(let t=arrival;t<=deadline;t++){
    held=closed(t)?0:held+1
    if(held===gate.hold)return t
  }
  return deadline+1
}
function routes(seed){
  const plans=[false,true].map(outer=>{
    const s=startEncounter(seed,outer,0,true,'ocean')
    order(s,'guide')
    return {arrival:forecast(s).arrival,gate:s.goal,deadline:s.deadline,schedule:s.battle.traffic}
  })
  const [north,outer]=plans
  const finish=(plan,closed)=>firstClear(plan.arrival,plan.gate,plan.deadline,closed)
  const northTime=finish(north,t=>occupied(north.schedule,t))
  const base=finish(outer,()=>false)
  return {outer,northTime,base,finish}
}
function compare(first,last){
  const totals={seeds:[first,last],pairs:last-first+1,preferredChanged:0,rows:[]}
  for(let seed=first;seed<=last;seed++){
    const {outer,northTime,base,finish}=routes(seed)
    const row={seed,northTime,base}
    for(const incident of [false,true]){
      const group=newConvoy(seed)
      if(!incident)group.delay=outer.deadline+1
      const busy=new Set()
      // Translate the convoy lane to the alternate passage. This is one
      // common offset for all members and both cases. Preserve every turn.
      for(let t=1;t<=outer.deadline;t++){
        moveConvoy(group,t)
        if(group.members.some(ship=>Math.hypot(ship.x+10800,ship.y-1950)<=outer.gate.radius))busy.add(t)
      }
      const time=finish(outer,t=>busy.has(t))
      assert.ok(time>=base)
      row[incident?'delayed':'steady']=time
    }
    if((row.delayed-northTime)*(row.steady-northTime)<0)totals.preferredChanged++
    totals.rows.push(row)
  }
  for(const key of ['steady','delayed']){
    const rows=totals.rows
    totals[key]={
      outerSlowed:rows.filter(r=>r[key]>r.base).length,
      northFaster:rows.filter(r=>r.northTime<r[key]).length,
      outerFaster:rows.filter(r=>r.northTime>r[key]).length,
      tie:rows.filter(r=>r.northTime===r[key]).length,
      maximumDelay:Math.max(...rows.map(r=>r[key]-r.base)),
      averageDelay:rows.reduce((sum,r)=>sum+r[key]-r.base,0)/rows.length
    }
  }
  return totals
}
console.log(JSON.stringify({scenario:'Translated civilian lane, 16 kn opening forecast, consecutive hold. Times in simulated seconds. 1321 means unfinished.',samples:[compare(0,127),compare(128,255)]},null,2))
