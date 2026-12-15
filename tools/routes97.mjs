// Predeclared navigation comparison. Reuse the existing parity42 encounter driver.
import assert from 'node:assert/strict'
import {finishTime} from './parity-run.mjs'
import {inside} from '../battle.js'
import {bergenNear} from '../traffic.js'
import {returnState} from '../review.js'
import {comparePassages} from '../passage-review.js'
import {order} from '../sim.js'

function decision(s){
  const view=comparePassages(s)
  if(!view)return {at:s.time,reason:'unavailable'}
  const {current,alternate,lossAt}=view
  const outer=current.finish??null,north=alternate.finish??null
  const reason=current.schedule.unknown||alternate.schedule.unknown?'uncertain':
    north==null?'no North finish':lossAt<=north?'predicted loss':
    outer!=null&&outer<=north?'keep earlier or tied':'switch'
  return {at:s.time,outer,north,lossAt:lossAt??null,reason}
}
function run(seed,policy){
  const r={wait:0,creditLost:0}
  let previous=0
  r.finish=finishTime('crossing',seed,policy!=='north',s=>{
    const b=s.battle
    if(s.time===1)assert.ok(b.guided&&s.targetSpeed===16)
    if(inside(s)&&returnState(s)==='Closed')r.wait++
    if(!s.result&&previous>b.plan.seconds)r.creditLost+=previous
    if(policy==='adaptive'&&!s.result&&!r.review&&bergenNear(s)){
      r.review=decision(s)
      if(r.review.reason==='switch'){
        const held=b.plan.seconds
        assert.ok(order(s,'divert'))
        r.creditLost+=held
      }
    }
    previous=b.plan.seconds
    if(s.result)Object.assign(r,{end:s.time,kits:s.repairs,water:b.own.water,crew:b.support.left,damage:[b.own.drive,b.own.helm,b.own.trim]})
  })
  return r
}
function median(a){
  if(!a.length)return null
  a.sort((x,y)=>x-y)
  return (a[(a.length-1)>>1]+a[a.length>>1])/2
}
const policies=['north','outer','adaptive']
function compare(first){
  const rows=Array.from({length:256},(_,i)=>{
    const seed=first+i
    const [north,outer,adaptive]=policies.map(p=>run(seed,p))
    if(adaptive.review?.reason!=='switch'){
      const {review,...actual}=adaptive
      assert.deepEqual(actual,outer)
    }
    return {seed,north,outer,adaptive}
  })
  const counts=rows.reduce((acc,r)=>{
    const reason=r.adaptive.review?.reason??'no review'
    acc[reason]=(acc[reason]??0)+1
    return acc
  },{})
  const exclusive=policy=>rows.filter(r=>r[policy].finish&&!r[policy==='north'?'outer':'north'].finish).length
  const stats=Object.fromEntries(policies.map(p=>{
    const wins=rows.map(r=>r[p]).filter(x=>x.finish)
    return [p,{wins:wins.length,failures:rows.length-wins.length,medianFinish:median(wins.map(x=>x.finish)),
      spentKits:rows.reduce((n,r)=>n+2-r[p].kits,0),waitingWins:wins.filter(x=>x.wait).length}]
  }))
  const best=stats.north.wins>stats.outer.wins?'north':'outer'
  const paired=rows.filter(r=>r[best].finish&&r.adaptive.finish)
  const wait=p=>median(paired.map(r=>r[p].wait))
  const baseline=wait(best),adaptive=wait('adaptive')
  const wins=stats[best].wins,delta=stats.adaptive.wins-wins
  const success=exclusive('north')>0&&exclusive('outer')>0&&
    (wins/256<=.9?delta>=26:delta>=0&&baseline>0&&adaptive<=.85*baseline)
  const switches=rows.filter(r=>r.adaptive.review?.reason==='switch')
  const changed={gains:switches.filter(r=>!r.outer.finish&&r.adaptive.finish).map(r=>r.seed),
    losses:switches.filter(r=>r.outer.finish&&!r.adaptive.finish).map(r=>r.seed)}
  const summary={first,last:first+255,stats,exclusive:[exclusive('north'),exclusive('outer')],counts,best,
    paired:paired.length,medianWait:[baseline,adaptive],
    totalWait:[best,'adaptive'].map(p=>paired.reduce((n,r)=>n+r[p].wait,0)),delta,changed,success}
  return {summary,rows}
}
const groups={diagnosis:257,comparison:513,replication:310001}
const first=groups[process.argv[2]]
assert.ok(Number.isInteger(first),'Choose diagnosis, comparison or replication')
const {summary,rows}=compare(first)
console.error(JSON.stringify(summary))
console.log(JSON.stringify({summary,rows}))
