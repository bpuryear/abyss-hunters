// From repo root: node tools/audit77.mjs > /tmp/audit77.json
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const load=name=>import(pathToFileURL(resolve(name+'.js')).href)
const {startEncounter}=await load('planner')
const {step}=await load('sim')
const {comparePassages}=await load('passage-review')
const {convoyAtOuter,bergenNear}=await load('traffic')
function audit(seed){
 const s=startEncounter(seed,true,0,true,'crossing')
 const r={seed,deadline:s.deadline,warning:null,unknown:null,windows:[],eta:null,possibleFinish:null,
   observed:[],entry:null,checkedTicks:0,wrongTicks:0,falseClear:0,falseBlocked:0}
 let active
 while(!s.result&&s.time<s.deadline){
   step(s)
   const now=s.time
   const gate=s.battle.traffic.alternate
   const inside=v=>Math.hypot(v.x-gate.x,v.y-gate.y)<=gate.radius
   if(inside(s))r.entry??=now
   if(r.warning===null&&bergenNear(s)){
     r.warning=now
     const before=structuredClone(s)
     const review=comparePassages(s)
     assert.deepEqual(s,before)
     if(review){
       const {eta,schedule,finish}=review.current
       r.windows=structuredClone(schedule.windows.filter(w=>w.source==='Convoy'))
       r.unknown=schedule.unknown
       r.eta=inside(s)?now:eta==null?null:now+eta
       r.possibleFinish=finish??null
     }
   }
   if(!r.warning)continue
   const actual=!!convoyAtOuter(s)
   assert.equal(actual,s.battle.convoy.members.some(inside))
   if(actual&&!active){active={start:now,end:null};r.observed.push(active)}
   else if(!actual&&active){active.end=now;active=null}
   if(r.unknown===false){
     const expected=r.windows.some(w=>w.start<=now&&now<w.end)
     r.checkedTicks++
     if(actual!==expected){
       r.wrongTicks++
       if(actual)r.falseClear++;else r.falseBlocked++
       r.firstError??=now
     }
   }
 }
 r.end=s.time
 r.projectedEntryBeyondEnd=r.windows.some(w=>w.start>r.end)
 r.projectedClearBeyondEnd=r.windows.some(w=>w.start<=r.end&&w.end>r.end)
 r.errorSeconds=r.entry!==null&&r.eta!==null?r.entry-r.eta:null
 return r
}
const rows=Array.from({length:256},(_,i)=>audit(i))
const count=f=>rows.filter(f).length
const sum=k=>rows.reduce((n,r)=>n+r[k],0)
const err=rows.map(r=>r.errorSeconds).filter(Number.isFinite).sort((a,b)=>a-b)
const summary={
 runs:rows.length,warnings:count(r=>r.warning!==null),unavailable:count(r=>r.unknown===null),
 unknown:count(r=>r.unknown===true),known:count(r=>r.unknown===false),
 checkedTicks:sum('checkedTicks'),wrongTicks:sum('wrongTicks'),falseClear:sum('falseClear'),falseBlocked:sum('falseBlocked'),
 disagreementSeeds:rows.filter(r=>r.wrongTicks).map(r=>r.seed),
 endBeforeDeadline:count(r=>r.end<r.deadline),predictedWindow:count(r=>r.windows.length),observedWindow:count(r=>r.observed.length),
 observedClear:count(r=>r.observed.some(w=>w.end!=null)),observedStillOccupied:count(r=>r.observed.some(w=>w.end===null)),
 predictedEntryBeyondEnd:count(r=>r.projectedEntryBeyondEnd),predictedClearBeyondEndAfterPredictedStart:count(r=>r.projectedClearBeyondEnd),
 player:{eta:count(r=>r.eta!==null),entered:count(r=>r.entry!==null),paired:err.length,exact:err.filter(v=>v===0).length,
 minError:err[0],maxError:err.at(-1),medianError:(err[Math.floor((err.length-1)/2)]+err[Math.floor(err.length/2)])/2,
 etaBeyondEnd:count(r=>r.eta>r.end),etaPassedWithoutEntry:count(r=>r.entry===null&&r.eta!==null&&r.eta<=r.end),
 noEtaButEntered:count(r=>r.eta===null&&r.entry!==null)}
}
console.log(JSON.stringify({setup:'Crossing v5 Gale and v4 other weather, Outer Standard defaults. No input after launch. First proximity tick through natural session end inclusive. Occupancy windows [start,end); null observed end means still occupied. ETA error = actual entry minus ETA in seconds. No extrapolation.',summary,rows},null,2))
