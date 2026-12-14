// From the desired checkout run node tools/cpu41.mjs [offshore|ocean]. Node 24.22.
// Compare older trees via git archive 3e42a08 -- '*.js' package.json | tar -x -C /tmp/...
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
const load=n=>import(resolve(n+'.js'))
const {startEncounter}=await load('planner')
const {step,forecast,order}=await load('sim')
const {respond}=await load('combat-watch')
const {reviewFrame}=await load('review')
const {publicFrame}=await load('playback')
const {encodeBattle,decodeBattle}=await load('single-check')
const mode=process.argv[2]||'ocean',ocean=mode==='ocean'
const fresh=()=>startEncounter(1987,false,0,true,ocean?'ocean':true)
const start=()=>{const s=fresh();order(s,'guide');return s}
const tick=(s,journal)=>{
 step(s);respond(s)
 const b=s.battle
 if(!s.result&&s.time===b.lastOwn&&!b.pumping){
  const key=b.patch?'pump':'patch'
  assert.ok(order(s,key,null))
  if(journal)journal.push([s.time,key,null])
 }
}
let sink=0
function bench(name,count,fn,unit=1){
 const stats=[]
 for(let batch=0;batch<12;batch++){
  const c=process.threadCpuUsage(),w=performance.now()
  for(let i=0;i<count;i++)sink+=fn()
  const elapsed=performance.now()-w,used=process.threadCpuUsage(c)
  if(batch>=3)stats.push([(used.user+used.system)/count/unit,elapsed*1000/count/unit])
 }
 const summary=i=>{
  const v=stats.map(r=>r[i]).sort((a,b)=>a-b)
  return [v[0],v[4],v[8]].map(k=>Number(k.toFixed(3)))
 }
 console.log(JSON.stringify({name,count,unit,cpu_us:summary(0),wall_us:summary(1)}))
}
const limit=fresh().deadline-20
console.log(JSON.stringify({mode,version:process.version,seed:1987,limit}))
for(const withFrames of [false,true]){
 bench(withFrames?'step+review+pose':'step',Math.ceil(8500/limit),()=>{
  const s=start()
  const frames=[]
  while(s.time<limit&&!s.result){
   if(withFrames)publicFrame(s)
   tick(s)
   if(withFrames)frames.push(reviewFrame(s))
  }
  assert.equal(s.time,limit)
  return s.time+frames.length
 },limit)
}
for(const time of ocean?[200,700,limit]:[200,limit]){
 const s=start(),journal=[[0,mode,0],[0,'guide',null]]
 while(s.time<time&&!s.result)tick(s,journal)
 assert.equal(s.time,time)
 const saved=encodeBattle(s,journal)
 assert.deepEqual(decodeBattle(saved).state,s)
 bench('forecast@'+time,Math.ceil(42000/(s.deadline-time)),()=>forecast(s).points.length)
 bench('decode@'+time,Math.ceil(3500/time),()=>decodeBattle(saved).state.time)
}
assert.ok(sink>0)
