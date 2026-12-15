// Matched conditions within each seed. No route, helm or crew changes after 08:00.
import {startEncounter} from '../planner.js'
import {order,step} from '../sim.js'
import {respond,assignWatch} from '../combat-watch.js'
import assert from 'node:assert/strict'
const trials=[]
let seed=0x146affa
function advance(s,to){
  while(!s.result&&s.time<to){step(s);respond(s)}
}
for(let i=0;i<32;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  for(const outer of [false,true]){
    const s=startEncounter(seed,outer,0,true,'kelda145','auto')
    assert.ok(assignWatch(s,'patch'))
    advance(s,480)
    assert.ok(!s.result)
    const results=[]
    for(const at of [480,960,null]){
      const b=structuredClone(s)
      if(at!=null){
        advance(b,at)
        if(!b.result)assert.ok(order(b,'withdraw'))
      }
      advance(b,b.deadline)
      assert.equal(b.result,'loss')
      results.push([b.battle.returned?'returned':b.hull?'expired':'lost',b.time])
    }
    trials.push({seed,outer,results})
  }
}
const summary=[480,960,null].map((at,i)=>{
  const counts={at,returned:0,expired:0,lost:0}
  for(const row of trials)counts[row.results[i][0]]++
  return counts
})
const changed=trials.filter(r=>r.results[0][0]!==r.results[1][0])
console.log(JSON.stringify({summary,differentAtEightVsSixteen:changed.length,trials},null,2))
