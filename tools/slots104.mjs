// node tools/slots104.mjs > /tmp/slots104.json
// All choices are scripted. Scoring the better of two Outer runs in hindsight
// tests for dominance, not the performance of a policy a captain can follow.
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {order,step} from '../sim.js'

const close={north:1005,outer:1215}
function trial(s,policy){
  const route=policy==='north'?'north':'outer'
  const outer=route==='outer'
  assert.equal(order(s,route+'Slot'),true)
  assert.equal(s.battle.duty.permit,route)
  assert.equal(s.battle.traffic.diverted,outer)
  assert.equal(s.deadline,close[route])
  assert.equal(s.targetSpeed,outer?0:16)
  assert.ok(s.battle.guided)
  while(!s.result){
    const now=s.time
    if(outer&&(policy==='early'?now===142:s.battle.secured===now))order(s,'speed',16)
    step(s)
    assert.equal(s.time,now+1)
    assert.ok(s.time<=close[route])
  }
  assert.equal(s.battle.traffic.diverted,outer)
  assert.ok(['loss','win'].includes(s.result))
  if(s.result==='win'){
    assert.ok(s.battle.secured)
    assert.equal(s.battle.plan.seconds,s.goal.hold)
    assert.ok(Math.hypot(s.x-s.goal.x,s.y-s.goal.y)<=s.goal.radius)
  }
  return {won:s.result==='win',time:s.time,release:s.battle.secured||null,loss:s.result==='loss'?s.reason:null}
}

function compare(rows,other){
  const counts={northOnly:0,outerOnly:0,both:0,neither:0},examples={}
  for(const row of rows){
    const north=row.north.won,outer=other(row)
    const key=north?(outer?'both':'northOnly'):(outer?'outerOnly':'neither')
    counts[key]++
    examples[key]??=row
  }
  return {counts,examples:Object.fromEntries(Object.entries(examples).map(([key,row])=>[key,row.seed]))}
}

function stats(results){
  const times=results.filter(r=>r.won).map(r=>r.time).sort((a,b)=>a-b)
  const n=times.length,losses={}
  for(const r of results)if(!r.won)losses[r.loss]=(losses[r.loss]||0)+1
  return {wins:n,losses,winSeconds:n?{min:times[0],median:(times[(n-1)>>1]+times[n>>1])/2,max:times.at(-1)}:null}
}

function sample(first){
  const rows=[]
  for(let seed=first;seed<first+96;seed++){
    const s=startEncounter(seed,false,0,true,'slot','auto')
    assert.equal(s.battle.duty.mode,'slot')
    for(let t=1;t<=60;t++){step(s);assert.equal(s.time,t)}
    assert.ok(!s.result&&!s.battle.secured)
    const row={seed}
    for(const policy of ['north','outer','early'])row[policy]=trial(structuredClone(s),policy)
    rows.push(row)
  }
  return {
    seeds:[first,first+95],
    stats:Object.fromEntries(['north','outer','early'].map(k=>[k,stats(rows.map(r=>r[k]))])),
    wait:compare(rows,r=>r.outer.won),
    early:compare(rows,r=>r.early.won),
    eitherOuterInHindsight:compare(rows,r=>r.early.won||r.outer.won),
    secondsBySeed:rows.map(r=>[r.seed,...[r.north,r.outer,r.early].map(x=>x.won?x.time:-x.time)])
  }
}

// The two exploratory misses prompted this additional pilot test.
// Never count these hand-picked recoveries as independent observations.
function recovery(seed,restart,cycle){
  const s=startEncounter(seed,false,0,true,'slot','auto')
  for(let t=0;t<60;t++)step(s)
  assert.equal(order(s,'outerSlot'),true)
  while(!s.result){
    if(s.time===restart)order(s,'speed',16)
    if(cycle&&s.battle.secured){
      const elapsed=s.time-s.battle.secured
      if(Math.hypot(s.x-s.goal.x,s.y-s.goal.y)<260){
        if(s.targetSpeed)order(s,'speed',0)
      }else if(elapsed%120===0)order(s,'speed',20)
      else if(elapsed%120===40)order(s,'speed',16)
    }
    step(s)
  }
  return {seed,restart,cycle,result:s.result,time:s.time}
}

console.log(JSON.stringify({
  close,method:'From one Auto North opening cloned at 60 seconds, book North at 16 kn, or book Outer and resume 16 kn on release (wait) or at 142 seconds (early). A win requires full passage by closing, inclusive. Negative seconds denote losses at that time. Columns are seed, North, Outer wait, Outer early.',
  calibration:sample(1),exploratory:sample(50001),independent:sample(70001),
  postHoc:{method:'Selected after examining exploratory losses. Book Outer, restart at 16 kn. With cycling, from release alternate 20 kn for 40 seconds then 16 kn for 80 seconds, stopping within 260 metres of the passage centre.',
    cases:[recovery(50040,190,true),recovery(50090,190,true),recovery(50090,207,false)]}
}))
