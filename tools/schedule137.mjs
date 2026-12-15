// Compare the same candidate draws. No selector can access a trial result.
import {early} from './early137.mjs'
import {trial,summary} from './north123.mjs'
import {drawOcean,drawDeparture} from '../ocean-choice.js'
import {crossingService} from '../convoy.js'
import assert from 'node:assert/strict'
const holdout=process.argv.includes('--holdout')
let state=holdout?0xd337fc1b:0xa502f735
const initial=state
function random(){
  state^=state<<13;state^=state>>>17;state^=state<<5
  return state>>>0
}
const pairs=Array.from({length:128},()=>[drawOcean(true,null,random),drawOcean(true,null,random)])
const seeds=[...new Set(pairs.flat())]
assert.equal(seeds.length,256)
const trials=new Map(seeds.map(seed=>[seed,{...trial(seed),early:early(seed)}]))
function score(ids){
  const rows=ids.map(seed=>trials.get(seed))
  const transfers={stay:0,divert:0,both:0,neither:0}
  const wins=route=>route.result==='win'
  const count=f=>rows.filter(f).length
  for(const r of rows){
    if(r.follow.switched===null)continue
    const stay=wins(r[r.initial]),divert=wins(r.follow)
    transfers[stay?divert?'both':'stay':divert?'divert':'neither']++
  }
  return {transfers,early:count(r=>r.seed%2===1),service:count(r=>crossingService(r.seed)),recall:count(r=>r.recall),startNorth:count(r=>r.initial==='north'),
    ...summary(rows),earlyPolicy:{wins:count(r=>wins(r.early)),turns:count(r=>r.early.turned!==null),saved:count(r=>wins(r.early)&&!wins(r.review)),lost:count(r=>!wins(r.early)&&wins(r.review))},noTestedWin:rows.filter(r=>![r.north,r.outer,r.follow,r.review].some(wins)).map(r=>r.seed)}
}
const scores={}
for(const [name,prefer] of Object.entries({uniform:()=>true,early:s=>s%2===1,busy:s=>s%2===1&&crossingService(s)})){
  const ids=pairs.map(([a,b])=>prefer(a)?a:b)
  if(name==='busy')assert.deepEqual(ids,pairs.map(([a,b])=>{
    const draws=[a/3,b/3]
    return drawDeparture(true,null,()=>draws.shift())
  }))
  scores[name]=score(ids)
}
console.error(scores)
console.log(JSON.stringify({initial,pairs,scores,trials:[...trials.values()]}))
