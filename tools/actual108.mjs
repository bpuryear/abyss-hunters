// Run from repository root. Emit the matched crew trial as JSON.
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const [{startEncounter},{step,order},{respond},{encodeBattle,decodeBattle},{suspended}]=await Promise.all(
  ['planner.js','sim.js','combat-watch.js','single-check.js','support.js'].map(file=>import(resolve(file))))
function advance(state,end){
  while(!state.result&&state.time<end){
    step(state)
    respond(state)
  }
}
function snapshot(s){
  const {own,support}=s.battle
  return {time:s.time,water:own.water,rooms:[...own.rooms],kits:s.repairs,active:support.active,held:suspended(s),progress:[...support.progress],crewLeft:support.left,pumping:!!s.battle.pumping,lost:s.result==='loss'}
}
const state=startEncounter(1,false,0,true)
const inputs=[[0,'plan',0],[179,'support',0]]
advance(state,179)
assert.ok(order(state,'support',0))
advance(state,183)
assert.deepEqual(state.battle.support,{active:0,left:57,progress:[3,0,0]})
assert.ok(suspended(state))
const raw=encodeBattle(state,inputs)
const report={seed:1,raw,initial:snapshot(state),roomOrder:['Drive','Helm','Trim'],workOrder:['Workshop','Quarters','Stores'],units:'Time, progress and crew left in seconds. Water out of 600, each room out of 200. Active -1 means idle.',trials:[]}
for(const pump of [false,true]){
  for(const [action,choice] of [['keep',null],['Quarters',1],['Stores',2],['pause',-1]]){
    const s=decodeBattle(raw).state
    assert.deepEqual(s,state)
    if(choice!==null)assert.ok(order(s,'support',choice))
    if(pump)assert.ok(order(s,'pump'))
    const samples=[]
    for(const t of [199,213,243]){
      advance(s,t)
      samples.push(snapshot(s))
      if(s.result)break
    }
    report.trials.push({action,pump,samples})
  }
}
console.log(JSON.stringify(report,null,2))
