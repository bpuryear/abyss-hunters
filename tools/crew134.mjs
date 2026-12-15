// node tools/crew134.mjs > docs/evidence/core134/trials.json
import assert from 'node:assert/strict'
import {crewDrill} from '../single-check.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {supportState} from '../support.js'
import {startEncounter} from '../planner.js'

function run(s,time){
  while(s.time<time&&!s.result){step(s);respond(s)}
}
function snapshot(s){
  return {time:s.time,water:s.battle.own.water,drive:s.battle.own.rooms[0],hull:s.hull,kits:s.repairs,
    crew:s.battle.support.left,progress:s.battle.support.progress,workshop:supportState(s,0),result:s.result}
}
function drill(spent){
  const {state:s}=crewDrill()
  const before=snapshot(s)
  assert.ok(order(s,'support',2))
  order(s,'repair')
  run(s,183+spent)
  const pause=snapshot(s)
  assert.ok(order(s,'support',-1))
  run(s,243)
  const reopened=snapshot(s)
  const accepted=order(s,'support',0)
  assert.equal(accepted,spent===15)
  run(s,285)
  const delivery=snapshot(s)
  run(s,s.deadline)
  return {spent,before,pause,reopened,accepted,delivery,end:snapshot(s)}
}

// Compare support orders under identical main crew orders. No later inputs.
function branch(start,i,pump){
  const s=structuredClone(start)
  assert.ok(order(s,'support',i))
  const pumps=pump&&order(s,'pump')
  run(s,s.time+60)
  const minute=snapshot(s)
  run(s,s.deadline)
  return {pumps,minute,end:snapshot(s)}
}
const rows=[]
for(let seed=1;seed<=288;seed++){
  const s=startEncounter(seed,false,0,true,'ocean112','auto')
  if(s.battle.duty)continue
  while(!s.result&&s.battle.lastOwn<0){step(s);respond(s)}
  assert.ok(!s.result&&[0,1,2].every(i=>supportState(s,i).available))
  for(const pump of [false,true])rows.push({seed,pump,first:snapshot(s),idle:branch(s,-1,pump),workshop:branch(s,0,pump),quarters:branch(s,1,pump),stores:branch(s,2,pump)})
}
assert.equal(rows.length,384)
const stats={}
for(const pump of [false,true])for(const key of ['idle','workshop','quarters','stores']){
  const a=rows.filter(r=>r.pump===pump).map(r=>r[key])
  stats[(pump?"pumps-":"idle-")+key]={pumps:a.filter(r=>r.pumps).length,won:a.filter(r=>r.end.result==='win').length,
    withKit:a.filter(r=>r.minute.kits>2).length,meanWater:a.reduce((n,r)=>n+r.minute.water,0)/a.length,
    meanEndTime:a.reduce((n,r)=>n+r.end.time,0)/a.length}
}
console.log(JSON.stringify({method:'Two drill branches with immediate main repair, then 192 standard North Auto openings on seeds 1–288. Leave pumps off or start pumps at first incident, select one support job or idle. No further orders. Water is in units out of 600. Time in seconds.',drill:[drill(15),drill(16)],stats,rows}))
