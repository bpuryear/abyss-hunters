// Controlled sensitivity check. Only the pilot cutoffs change. The second
// schedule is experimental and cannot be selected in the shipping planner.
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import assert from 'node:assert/strict'

const seed=70001
const initial=startEncounter(seed,false,0,true,'slot','auto')
while(initial.time<60)step(initial)
const results=[]
for(const [northClose,outerClose] of [[1005,1215],[1125,1095]]){
  for(const side of ['north','outer']){
    const s=structuredClone(initial)
    Object.assign(s.battle.duty,{northClose,outerClose})
    assert.ok(order(s,side+'Slot'))
    while(!s.result){
      if(side==='outer'&&s.battle.secured===s.time)order(s,'speed',16)
      step(s)
    }
    results.push({northClose,outerClose,side,time:s.time,result:s.result})
  }
}
assert.deepEqual(results.map(row=>row.result),['loss','win','win','loss'])
console.log(JSON.stringify({seed,results},null,2))
