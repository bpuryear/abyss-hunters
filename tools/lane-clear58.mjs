// Geometry screen only. Simulate undisturbed surface shipping, ignoring
// player actions. The translated convoy reacts to each visible ship.
import {startEncounter} from '../planner.js'
import {moveConvoy} from '../convoy.js'
import {order,forecast} from '../sim.js'
import {occupied,moveTransit} from '../traffic.js'
import {vesselFor} from '../regions.js'
import {coastClearance} from './coast-clear58.mjs'
import assert from 'node:assert/strict'

function clearTime(arrival,gate,deadline,blocked){
  let hold=0
  for(let t=arrival;t<=deadline;t++){
    hold=blocked(t)?0:hold+1
    if(hold===gate.hold)return t
  }
  return deadline+1
}
function screen(lookahead){
  const offset=10800
  const min={},flags={},sample=[],pairs=[]
  let yieldRuns=0,occupiedRuns=0
  for(let seed=0;seed<256;seed++)for(const delayed of [false,true]){
    const s=startEncounter(seed,false,0,true,'ocean')
    const {convoy:g,traffic}=s.battle,gate=traffic.alternate
    const plan=startEncounter(seed,true,0,true,'ocean')
    order(plan,'guide')
    order(s,'guide')
    const arrival=forecast(plan).arrival
    const north=clearTime(forecast(s).arrival,traffic.main,s.deadline,t=>occupied(traffic,t))
    const blocked=new Set()
    const dx=gate.x+offset,dy=gate.y-1950
    const ships=s.contacts.filter(v=>v.kind==='ship'||v.role==='Traffic')
    if(!delayed)g.delay=s.deadline+1
    const translated=ships.map(v=>{
      const {length,beam}=vesselFor(s.battle.c,v.id)
      return {id:v.id,r:Math.hypot(length,beam)/2}
    })
    const ferry=ships.find(v=>v.role==='Traffic')
    const future=Array.from({length:lookahead/5},()=>({heading:ferry.heading}))
    const reservations=[...translated,...future]
    const failures=new Set()
    let yielded=false,entered=false
    function measure(key,m,t,id,other){
      if(!min[key]||m<min[key].metres)min[key]={metres:m,seed,delayed,t,id,other}
      if(m<=0)failures.add(key)
    }
    for(let t=0;t<=s.deadline;t++){
      for(const [i,v] of ships.entries()){
        if(v.role==='Traffic')moveTransit(v,traffic,t)
        else if(t){
          const a=v.heading*Math.PI/180
          v.x+=Math.sin(a)*v.speed*.514444
          v.y+=Math.cos(a)*v.speed*.514444
        }
        translated[i].x=v.x-dx
        translated[i].y=v.y-dy
      }
      // Test the public transit schedule as a moving reservation. Shift
      // the reservation 55 metres south to cover the approach to the lane.
      for(let j=0;j<future.length;j++){
        const p=future[j]
        moveTransit(p,traffic,t+5*(j+1))
        p.x-=dx
        p.y-=dy+55
      }
      if(t)moveConvoy(g,t,reservations)
      for(const [i,v] of g.members.entries()){
        const x=v.x+dx,y=v.y+dy,r=v.kind==='liner'?80:25
        if(v.job==='Yielding')yielded=true
        if(Math.hypot(x-gate.x,y-gate.y)<=gate.radius){entered=true;blocked.add(t)}
        measure('shore',coastClearance(s,x,y)-r,t,v.id,'land')
        for(const h of s.hazards)measure('bank',Math.hypot(x-h.x,y-h.y)-h.radius-r,t,v.id,h.name)
        for(const ship of translated)measure('ship',Math.hypot(ship.x-v.x,ship.y-v.y)-r-ship.r,t,v.id,ship.id)
        for(let j=0;j<i;j++){
          const u=g.members[j]
          measure('convoy',Math.hypot(u.x-v.x,u.y-v.y)-r-80,t,v.id,u.id)
        }
      }
    }
    const finish=clearTime(arrival,gate,s.deadline,t=>blocked.has(t))
    if(!delayed)pairs.push({seed,north,steady:finish})
    else pairs.at(-1).delayed=finish
    if(yielded)yieldRuns++
    if(entered)occupiedRuns++
    for(const key of failures)flags[key]=(flags[key]??0)+1
    if(failures.size&&sample.length<6)sample.push({seed,delayed,flags:[...failures]})
  }
  for(const r of Object.values(min)){
    assert.ok(Number.isFinite(r.metres))
    r.metres=Math.round(r.metres*10)/10
  }
  const changed=pairs.filter(r=>(r.steady-r.north)*(r.delayed-r.north)<0)
  const misses=pairs.filter(r=>Math.max(r.steady,r.north,r.delayed)>1320)
  return {offset,lookahead,runs:512,yieldRuns,occupiedRuns,min,flags,sample,changed,misses}
}
console.log(JSON.stringify((process.argv.length>2?process.argv.slice(2).map(Number):[0,60]).map(screen),null,2))
