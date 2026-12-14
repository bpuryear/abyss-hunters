// Scripted save/load soak. Compare both branches of every patrol at the end.
import assert from 'node:assert/strict'
import {create,order,step} from '../sim.js'
import {loadPatrol,savePatrol} from '../save.js'
const total=Number(process.env.PATROLS||256)
const started=performance.now()
const db=new Map()
const storage={getItem:key=>db.get(key),setItem:(key,value)=>db.set(key,value)}
const counts={win:0,loss:0,rescued:0}
let ticks=0,saves=0,highWater=0
function orders(s,policy){
  if(policy===0)return
  const distance=Math.hypot(s.x-s.goal.x,s.y-s.goal.y)
  if(policy===1&&s.phase==='escape'&&!s.rescued&&!s.rescue.active)order(s,'divert')
  order(s,'heading',Math.atan2(s.goal.x-s.x,s.goal.y-s.y)*180/Math.PI)
  const atRaft=s.rescue?.active&&distance<530
  order(s,'speed',atRaft?0:s.phase==='recover'&&distance<1100?6:20)
  if(s.phase==='escape')order(s,'depth',atRaft&&s.rescue.ready&&s.speed===0?0:20)
}
for(let i=0;i<total;i++){
  const seed=Math.imul(i+1,2654435761)>>>0
  const base=create(seed)
  let copy=create(seed)
  while(!base.result){
    if(base.time%10===0){
      orders(base,i%3)
      orders(copy,i%3)
    }
    step(base);step(copy);ticks++
    if(!base.result&&base.time%47===0){
      assert.ok(savePatrol(copy,storage),'save failure at '+seed+' tick '+base.time)
      const {state,recovered}=loadPatrol(storage)
      assert.ok(state&&!recovered)
      copy=state;saves++
    }
  }
  assert.deepEqual(copy,base,'diverged at seed '+seed)
  counts[copy.result]++
  if(copy.rescued&&copy.result==='win')counts.rescued++
  highWater=Math.max(highWater,process.memoryUsage().rss)
}
console.log(JSON.stringify({total,ticks,saves,counts,highWater,durationMs:performance.now()-started}))
