// Compare the first projection to actual passage entry with no subsequent orders.
// No mission completion or clearance is required. The clock stops on loss.
import {startEncounter} from '../planner.js'
import {order,forecast,step} from '../sim.js'
import assert from 'node:assert/strict'
const marks=[[200,350],[-430,640],[250,1200],[200,0]]
const rows=[]
for(const control of [true,false])for(const mark of marks){
  const row={control,mark:mark.join(','),runs:0,handoffExact:0,wide:0,predicted:0,exact:0,shifted:0,missed:0,unforecast:0}
  for(let seed=1;seed<=128;seed++)for(const outer of [false,true]){
    const s=startEncounter(seed,outer)
    if(control)s.battle.enemyAt=s.deadline+1
    assert.ok(order(s,'waypoint',mark))
    const f=forecast(s)
    let handoff,entry
    while(!s.result&&(!entry||!handoff)){
      step(s)
      if(!s.battle.waypoint&&!handoff){
        handoff=s.time
        if(Math.hypot(s.x-mark[0],s.y-mark[1])>60)row.wide++
      }
      if(Math.hypot(s.x-s.goal.x,s.y-s.goal.y)<=s.goal.radius)entry??=s.time
    }
    row.runs++
    if(handoff&&handoff===f.waypointArrival)row.handoffExact++
    if(f.arrival){
      row.predicted++
      if(!entry)row.missed++
      else if(entry===f.arrival)row.exact++
      else row.shifted++
    }else if(entry)row.unforecast++
  }
  if(control){
    assert.equal(row.handoffExact,row.runs)
    assert.equal(row.exact,row.predicted)
  }
  rows.push(row)
}
console.log(JSON.stringify(rows,null,2))
