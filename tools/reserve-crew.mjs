// Run with node tools/reserve-crew.mjs. Two one-shot assignments, matched by seed.
import assert from 'node:assert/strict'
import {sortie,step,order} from '../sim.js'
import {newTheatre} from '../breakwater.js'
import {prepareCrossing} from '../crossing.js'
import {assignWatch,respond} from '../combat-watch.js'
import {full} from '../integrity.js'

function run(seed,first){
  const s=prepareCrossing(sortie(newTheatre(seed,2),0))
  const b=s.battle, kits=s.repairs, goal={...s.goal}
  const distance=()=>Math.hypot(s.x-goal.x,s.y-goal.y)
  let opening,entry,water,progress,pumpTicks=0,patchTicks=0
  assert(assignWatch(s,first))
  while(!s.result){
    if(s.time===65)order(s,'guide')
    pumpTicks+=Number(!!b.pumping)
    patchTicks+=Number(!!b.patch?.remaining)
    step(s)
    respond(s)
    assert(s.time<=s.deadline)
    if(b.lastOwn===s.time){
      opening??={time:s.time,key:b.own.latest,distance:distance(),water:b.own.water}
    }
    if(!opening)continue
    const age=s.time-opening.time
    if(s.time-b.lastOwn===30 && b.pumping){
      order(s,'pump')
      assert(!b.pumping)
    }
    if(age===60)assert(assignWatch(s,first==='pump'?'patch':'pump'))
    if(age===145){
      water=b.own.water
      progress=opening.distance-distance()
    }
    if(distance()<=goal.radius)entry??=s.time
  }
  assert.equal(kits-s.repairs,1)
  assert.equal(pumpTicks,30)
  assert.equal(patchTicks,30)
  assert(Number.isFinite(progress))
  // Disallow an entry first observed on the terminal tick from counting as live.
  return {opening,entered:entry<s.time,terminalEntry:entry===s.time,water,progress,end:s.time,
    foundered:b.own.water>=full,reason:s.reason}
}

function report(first){
  const pairs=[]
  for(let seed=first;seed<first+128;seed++){
    const a=run(seed,'patch'), b=run(seed,'pump')
    assert.deepEqual(a.opening,b.opening,'Different first breach on seed '+seed)
    pairs.push({seed,a,b})
  }
  console.log('\nSeeds',first,'through',first+127)
  const rows=[]
  for(const key of ['all','drive','helm','trim']){
    const group=pairs.filter(({a})=>key==='all'||a.opening.key===key)
    const sum=fn=>group.reduce((n,{a,b})=>n+Number(fn(a,b)),0)
    const mean=fn=>+(sum(fn)/group.length).toFixed(2)
    rows.push({opening:key,n:group.length,
      patchOnly:sum((a,b)=>a.entered&&!b.entered),pumpOnly:sum((a,b)=>b.entered&&!a.entered),
      both:sum((a,b)=>a.entered&&b.entered),neither:sum((a,b)=>!a.entered&&!b.entered),
      patchWater:mean(a=>a.water),pumpWater:mean((a,b)=>b.water),
      pumpMinusPatchMetres:mean((a,b)=>b.progress-a.progress)})
  }
  console.table(rows)
  for(const [policy,k] of [['patch first','a'],['pump first','b']]){
    const arm=pairs.map(row=>row[k])
    const ends=Object.create(null)
    for(const r of arm){
      const tag=r.end+'s · '+r.reason
      ends[tag]=(ends[tag]??0)+1
    }
    const terminalOnly=pairs.filter(row=>row[k].terminalEntry).map(row=>row.seed)
    console.log(policy,'· first inside on terminal tick only (excluded seeds)',JSON.stringify(terminalOnly))
    console.log(policy,'· entered',arm.filter(r=>r.entered).length,
      '· foundered',arm.filter(r=>r.foundered).length,'· end times from launch and reasons',JSON.stringify(ends))
  }
}

console.log('Single battle. Main route guidance at 65 s. First assignment preselected. Opposite assignment queued 60 s after first breach for the next breach.')
console.log('Both orders verified per run: 30 s pumping, 30 s patching, one kit spent. No further intervention.')
console.log('Circle entries count any live tick inside the initial circle from first breach onward, regardless of mission status. No victory inferred.')
console.log('Mean water (capacity '+full+') and difference in metres gained toward the original center measured 145 s after first breach. Positive favors pump-first progress.')
console.log('Only foundering establishes survival time. Other end times are censored.')
report(2501)
report(5001)
