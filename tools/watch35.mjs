// From the project root: node tools/watch35.mjs   (optional START=1 N=256)
// Uniform crew scripts only. No mission commands. "Afloat" is not a victory.
import {resolve} from 'node:path'
const load=file=>import(resolve(file+'.js'))
const {startEncounter,watches}=await load('planner')
const {order,step}=await load('sim')
const {respond}=await load('combat-watch')
const {supportState}=await load('support')
const N=Number(process.env.N||256),start=Number(process.env.START||1)
const policies=[
  ['Idle',Infinity,[]],
  ['Repair immediately',0,[]],
  ['Workshop first',0,[0,1,2]],
  ['Late relief',75,[1,2,0]],
  ['Delayed work',75,[0,1,2],135],
  ['Support only',Infinity,[0,1,2]]
]
function run(seed,outer,w,[name,lag,jobs,begin=0]){
  const s=startEncounter(seed,outer,w),b=s.battle,m=b.own
  let impaired=0,spent=0,next=Infinity,peak=0
  const incidents=[]
  while(!s.result){
    step(s)
    respond(s)
    if(b.lastOwn===s.time){incidents.push(s.time);next=s.time+lag}
    if(s.result)break
    if(m.drive+m.helm+m.trim)impaired++
    peak=Math.max(peak,m.water)
    if(s.time>=next&&s.repairs&&!s.repairing&&m.drive+m.helm+m.trim){
      order(s,'repair')
      if(s.repairing){respond(s);next=Infinity;spent++}
    }
    if(s.time>=begin&&b.support.active<0){
      const i=jobs.find(i=>supportState(s,i).available)
      if(i!==undefined)order(s,'support',i)
    }
  }
  return {alive:s.hull>0,time:s.time,jobs:[0,1,2].filter(i=>supportState(s,i).done).length,
    spent,kits:s.repairs,impaired,water:m.water,peak,leaks:m.drive+m.helm+m.trim,incidents:incidents.join('/')}
}
const seeds=Array.from({length:N},(_,i)=>i+start)
console.log('Seeds',start,'to',start+N-1,'inclusive. Afloat = survived through timeout. Impaired seconds include any active leak. Water units out of 600. Peak excludes terminal tick. Workshop first queues Workshop, Quarters, Stores. Late relief delays repairs 75s and queues Quarters, Stores, Workshop. Delayed work delays repairs 75s and starts Workshop-first queue at 135s. Unavailable jobs skipped.')
for(const outer of [false,true]){
  const table=[]
  for(const policy of policies)for(const [w,watch] of watches.entries()){
    const rows=seeds.map(seed=>run(seed,outer,w,policy))
    const mean=k=>+(rows.reduce((n,r)=>n+r[k],0)/N).toFixed(2)
    table.push({route:outer?'Outer':'North',policy:policy[0],watch:watch.name,afloat:rows.filter(r=>r.alive).length,
      end:mean('time'),jobs:mean('jobs'),spent:mean('spent'),kits:mean('kits'),impaired:mean('impaired'),peak:mean('peak'),water:mean('water'),leaks:mean('leaks'),incidents:new Set(rows.map(r=>r.incidents)).size})
  }
  console.table(table)
}
