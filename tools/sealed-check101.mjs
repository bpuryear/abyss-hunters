// Hold the speed-only policies from sealed101 fixed outside the original sample.
// Manual retains departure speed and heading. This is not a manual pilot model.
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {dutyEvent} from '../patrol-duty.js'

const policies=['straight','wait','respond']
const seeds=Array.from({length:96},(_,i)=>50001+i)
const orders=new Map(),groups=[]
for(const outer of [false,true])for(const helm of ['auto','manual']){
  const rows=policies.map(policy=>{
    const counts=()=>({n:0,check:0,won:0})
    const row={policy,...counts(),recall:counts(),relief:counts()}
    const speeds=new Set()
    for(const seed of seeds){
      const s=startEncounter(seed,outer,0,true,'sealed',helm)
      assert.equal(!!s.battle.guided,helm==='auto')
      speeds.add(s.targetSpeed)
      let message
      if(policy==='wait')order(s,'speed',0)
      while(!s.result){
        step(s)
        if(s.time===60){
          message=dutyEvent(s)
          assert.match(message,/^(Recall|Relief)/)
          if(policy==='respond'&&message.startsWith('Relief'))order(s,'speed',0)
        }
        if(s.time===180&&!s.result&&s.targetSpeed===0)order(s,'speed',16)
      }
      assert.ok(message&&s.time>=180)
      if(orders.has(seed))assert.equal(orders.get(seed),message)
      orders.set(seed,message)
      for(const group of [row,message.startsWith('Recall')?row.recall:row.relief]){
        group.n++
        if(s.battle.secured===180)group.check++
        if(s.result==='win')group.won++
      }
    }
    return {...row,initialOrderedKnots:[...speeds]}
  })
  groups.push({route:outer?'Outer':'North',helm,rows})
}
console.log(JSON.stringify({seeds:[seeds[0],seeds.at(-1)],runs:seeds.length*groups.length*policies.length,
  limitation:'Manual retains departure heading without steering corrections. These speed-only scripts cannot estimate skilled manual performance.',
  check:'03:00 assignment passed',won:'Full voyage won',groups},null,2))
