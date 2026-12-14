// From the repo root on Node 24.22 with local history:
// old=$(mktemp -d)
// git archive 462eabe -- '*.js' package.json | tar -x -C "$old"
// node tools/cost43.mjs "$old"
// Main-thread CPU only. No renderer, browser storage or GPU timing.
import {resolve} from 'node:path'
import {existsSync} from 'node:fs'
import assert from 'node:assert/strict'
assert.ok(process.argv[2],'Pass the extracted 0.42 root directory')
const seconds=1300,seed=1987
async function prepare(path){
  const load=name=>import(resolve(path,name+'.js'))
  const {startEncounter}=await load('planner')
  const {step,order}=await load('sim')
  const {reviewFrame}=await load('review')
  const {publicFrame}=await load('playback')
  const {respond}=await load('combat-watch')
  const {encodeBattle,decodeBattle}=await load('single-check')
  const {floatPose,swell}=await load('float')
  function run(){
    const s=startEncounter(seed,false,0,true,'ocean'),journal=[[0,'ocean',0]]
    const input=key=>{order(s,key);journal.push([s.time,key,null])}
    input('guide')
    const frames=[reviewFrame(s)]
    let prior
    while(s.time<seconds&&!s.result){
      prior=publicFrame(s)
      step(s)
      respond(s)
      if(s.battle.lastOwn===s.time&&!s.battle.pumping)input(s.battle.patch?'pump':'patch')
      frames.push(reviewFrame(s))
    }
    return {s,journal,frames,prior}
  }
  const {s,journal,frames,prior}=run()
  assert.equal(s.time,seconds)
  const raw=encodeBattle(s,journal),copy=decodeBattle(raw)
  assert.deepEqual(copy.state,s)
  assert.deepEqual(copy.review,frames)
  assert.deepEqual(copy.previousPose,prior)
  const members=s.battle.convoy.members
  const history=existsSync(resolve(path,'stern.js'))
  if(history){
    const {sternAt}=await load('stern')
    for(const [i,m] of members.entries())for(let age=0;age<=40;age++){
      assert.deepEqual(sternAt(copy.state.battle.convoy.members[i],age),sternAt(m,age))
    }
  }
  const boats=[s,...members].map((v,i)=>[v.x,-v.y,-v.heading*Math.PI/180,[85,148,148,42][i],[10,22,22,11][i]])
  return {raw,history,waves:swell.length,
    fourHulls:i=>{
      let sum=0
      for(const [x,z,a,l,b] of boats){
        const p=floatPose(x,z,a,l,b,i/60,.7)
        sum+=p.heave+p.roll+p.pitch
      }
      return sum
    },
    tickWithPoseAndReview:()=>run().frames.length,
    encodeWithValidation:()=>encodeBattle(s,journal).length,
    decode:()=>decodeBattle(raw).review.length}
}
const before=await prepare(process.argv[2]),after=await prepare('.')
assert.equal(before.raw,after.raw)
assert.ok(!before.history&&after.history)
const report={node:process.version,seed,seconds,waves:[before.waves,after.waves],journalBytes:Buffer.byteLength(after.raw),
  units:'Main-thread CPU microseconds per operation. Median of seven batches, excluding two warmups.',measurements:{}}
let sink=0
for(const [name,count,unit] of [['fourHulls',4000,1],['tickWithPoseAndReview',10,seconds],['encodeWithValidation',10,1],['decode',10,1]]){
  const results=[[],[]]
  for(let batch=0;batch<9;batch++){
    for(const index of batch%2?[1,0]:[0,1]){
      const fn=(index?after:before)[name]
      const t=process.threadCpuUsage()
      for(let i=0;i<count;i++)sink+=fn(i)
      const elapsed=process.threadCpuUsage(t)
      if(batch>=2)results[index].push((elapsed.user+elapsed.system)/(count*unit))
    }
  }
  const [baseline,current]=results.map(values=>Number(values.sort((a,b)=>a-b)[3].toFixed(3)))
  report.measurements[name]={runsPerBatch:count,baseline,current,changePercent:Number((100*(current/baseline-1)).toFixed(1))}
}
assert.ok(Number.isFinite(sink))
console.log(JSON.stringify(report,null,2))
