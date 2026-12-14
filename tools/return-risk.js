import {create, order, step} from '../sim.js'
const distance=s=>Math.hypot(s.goal.x-s.x,s.goal.y-s.y)
function aim(s){order(s,'heading',Math.atan2(s.goal.x-s.x,s.goal.y-s.y)*180/Math.PI)}
function until(s,done){while(!s.result && !done())step(s)}
function outbound(seed){
  const s=create(seed)
  until(s,()=>s.phase==='recover')
  aim(s)
  until(s,()=>distance(s)<=1100)
  order(s,'speed',6)
  until(s,()=>s.phase==='escape')
  if(s.result) throw Error(seed+': '+s.reason)
  return s
}
function run(s,divert,delay,speed){
  const wait=()=>{const target=s.time+delay;until(s,()=>s.time>=target)}
  function leg(){
    wait()
    aim(s)
    order(s,'depth',20)
    order(s,'speed',Math.min(s.speed,4))
    until(s,()=>Math.abs(s.heading-s.targetHeading)<.1)
    order(s,'speed',speed)
  }
  if(divert){
    order(s,'divert')
    leg()
    until(s,()=>distance(s)<=500)
    order(s,'speed',0)
    until(s,()=>s.speed===0 && s.rescue.ready)
    order(s,'depth',0)
    until(s,()=>s.rescued)
  }
  leg()
  until(s,()=>s.result)
  if(s.result==='loss' && (!s.reason.includes('window')||!s.rescued)) throw Error(s.seed+' '+s.time+' '+s.reason+' '+s.rescued)
  return [s.result,s.time,s.rescued,s.hull,Math.ceil(distance(s)-s.goal.radius)]
}
const starts=[1987,1,27,102,212,555,1988,2025,12345,77777,987654,677891].map(outbound)
console.log('seed, recovery second, position x, position y',starts.map(s=>[s.seed,s.time,Math.round(s.x),Math.round(s.y)]))
for(const speed of [15,16,17,18,20]){
 for(const delay of [0,8,16,32]){
  const rows=starts.map(s=>[false,true].map(d=>run(structuredClone(s),d,delay,speed)))
  const wins=i=>rows.filter(r=>r[i][0]==='win').length
  console.log({speed,delay,direct:wins(0),divert:wins(1),defaultSeed:rows[0], seed677891:rows.at(-1)})
 }
}
