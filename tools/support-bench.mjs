// node tools/support-bench.mjs [first seed]. Single support decision at t=159. Match the main pump schedule within each block.
import assert from 'node:assert/strict'
import {sortie,step,order} from '../sim.js'
import {newTheatre} from '../breakwater.js'
import {prepareCrossing} from '../crossing.js'
import {full} from '../integrity.js'
import {supportState} from '../support.js'

const start=Number(process.argv[2]??1987)
assert(Number.isInteger(start)&&start>=0&&start+127<2**32)
const names=['Workshop','Quarters','Stores']
const at=159, sample=219

function trial(initial,job,duration){
  // All four branches start from exactly the same natural incident history.
  const s=structuredClone(initial)
  const b=s.battle
  const kits=s.repairs
  const assigned=job>=0
  if(duration)assert(order(s,'pump'))
  if(assigned){
    assert(order(s,'support',job))
    assert.equal(b.support.active,job,'Assignment rejected on seed '+s.battle.c.seed)
  }
  let water,stalled=false,completion=null
  while(!s.result){
    assert.equal(!!b.pumping,s.time-at<duration)
    const prior=b.support.left
    step(s)
    assert(s.time<=s.deadline)
    if(assigned && completion===null && !s.result){
      if(supportState(s,job).done)completion=s.time
      else if(b.support.left===prior){
        assert(supportState(s,job).blocked,'Unexpected stall with a dry station')
        stalled=true
      }
    }
    if(s.time===sample)water=b.own.water
    if(s.time===at+duration)assert(order(s,'pump'))
  }
  assert(Number.isFinite(water),'Missing observation at t='+sample)
  const {support,own}=b
  const gained=s.repairs-kits
  assert.equal(gained,Number(job===0&&completion!==null))
  assert.equal(60-support.left,assigned?support.progress[job]:0)
  assert.equal(support.progress.reduce((a,b)=>a+b,0),60-support.left)
  return {completed:completion!==null,stalled,water,gained,crew:60-support.left,
    foundered:own.water>=full,end:s.time,reason:s.reason}
}

const starts=[]
for(let seed=start;seed<start+128;seed++){
  const s=prepareCrossing(sortie(newTheatre(seed,2),0))
  while(s.time<at&&!s.result)step(s)
  assert(!s.result&&s.time===at&&s.battle.lastOwn===at,'Unexpected start on seed '+seed)
  assert.equal(s.battle.support.left,60)
  starts.push(s)
}

console.log('Single battle, seeds',start,'to',start+127,'inclusive. Each seed branched at t='+at+' after step. Within each pump schedule the baseline has no support. Each other branch selects one support job once.')
console.log('Stalled counts runs with at least one blocked tick before completion. Water is measured at t='+sample+' out of '+full+'. Crew seconds spent and net kits gained are totals.')
console.log('End times are seconds from launch. Only foundering establishes survival time. Other outcomes are censored.')
// Test two fixed release times and continuous pumping as a sensitivity check.
for(const duration of [0,45,60,Infinity]){
  console.log('\nMain pumps:',duration===Infinity?'continuous from t='+at:duration?'t='+at+' to t='+(at+duration):'off')
  const pairs=starts.map(s=>({
    baseline:trial(s,-1,duration),
    arms:names.map((_,i)=>trial(s,i,duration))
  }))
  const rows=[]
  for(const job of [-1,0,1,2]){
    const assigned=job>=0
    const outcomes={}
    const group=pairs.map(({baseline,arms})=>{
      const r=assigned?arms[job]:baseline
      const key=r.end+'s '+r.reason
      outcomes[key]=(outcomes[key]??0)+1
      return {r,baseline}
    })
    const sum=fn=>group.reduce((n,{r,baseline})=>n+Number(fn(r,baseline)),0)
    const mean=fn=>+(sum(fn)/group.length).toFixed(2)
    const name=names[job]??'No support'
    rows.push({name,n:group.length,completed:assigned?sum(r=>r.completed):'-',
      stalled:assigned?sum(r=>r.stalled):'-',crewSec:sum(r=>r.crew),kits:sum(r=>r.gained),
      meanWater:mean(r=>r.water),drier:sum((r,b)=>r.water<b.water),
      foundered:sum(r=>r.foundered),meanEnd:mean(r=>r.end),gainSec:mean((r,b)=>r.end-b.end),
      later:sum((r,b)=>r.end>b.end),earlier:sum((r,b)=>r.end<b.end)})
    console.log(name,JSON.stringify(outcomes))
  }
  console.table(rows)
}
console.log('Drier, later, earlier and mean end-time gain compare each seed with its own no-support baseline on the same pump schedule. A drier boat or extra kit need not extend survival. This fixed order tests neither spending the new kit nor switching away from a stalled job.')
