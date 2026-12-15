import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
const threshold=process.argv.includes('--reserve')?120:1
const fresh=process.argv.includes('--fresh')
let seed=fresh?0x147affe:0x147beef
const runs=[]
function branch(game,file){
  const s=structuredClone(game)
  assert.ok(order(s,file?'fileDiversion':'withdraw'))
  let stores=false
  while(!s.result){
    if(!stores&&s.battle.own.water>=threshold)stores=order(s,'support',2)
    step(s)
  }
  return {end:s.result==='win'?'credit':s.battle.returned?'returned':s.hull?'timeout':'lost',time:s.time,stores}
}
for(let i=0;i<(fresh?512:128);i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const s=startEncounter(seed,false,2,true,'kelda147','auto')
  const b=s.battle
  const history=[]
  while(!s.result&&!['Delivered','Diverted'].includes(b.cargo.state)){
    step(s)
    if(b.cargo.at===s.time)history.push([s.time,b.cargo.state])
  }
  const record={seed,history}
  if(b.cargo.state==='Diverted'){
    record.file=branch(s,true)
    record.withdraw=branch(s,false)
  }
  runs.push(record)
}
const diverted=runs.filter(r=>r.file)
function count(rows){
  return rows.reduce((a,k)=>{a[k]=(a[k]||0)+1;return a},{})
}
console.log(JSON.stringify({fresh,threshold,summary:{states:count(runs.map(r=>r.history.map(e=>e[1]).join('/'))),paired:count(diverted.map(r=>r.file.end+'/'+r.withdraw.end))},runs},null,2))
