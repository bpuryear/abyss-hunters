// From project root: node tools/sweep41.mjs. SEEDS defaults to 1..256.
// The existing bluewater.test.js opening event starts the crossing. Keep
// Sable in the scene until timeout to observe movement after the transit.
// Every input goes through the public simulation, including damage control.
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const {startEncounter}=await import(resolve('planner.js'))
const {step,order}=await import(resolve('sim.js'))
const {respond}=await import(resolve('combat-watch.js'))
const {encodeBattle,decodeBattle}=await import(resolve('single-check.js'))
const {escortAt}=await import(resolve('crossing.js'))
const {occupied}=await import(resolve('traffic.js'))
const {vesselFor}=await import(resolve('regions.js'))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const n=Number(process.env.SEEDS||256)
const groups={},min={},stats={seeds:n,replays:0,released:0,stillHeld:0,clearForHold:0,insufficientTime:0,observedPostExitTicks:0}
for(let seed=1;seed<=n;seed++){
  const s=startEncounter(seed,false,0,true,'ocean'),b=s.battle,t=b.traffic
  const vessel=s.contacts.find(v=>v.id==='C06')
  const side=vessel.x>0?'east':'west'
  const radius=id=>vesselFor(b.c,id).length/2
  const ownRadius=radius(vessel.id)
  assert.ok(distance(vessel,s)>12000,'opening distance seed '+seed)
  const others=s.contacts.filter(x=>x!==vessel&&x.kind!=='site').map(x=>({x,r:ownRadius+radius(x.id)}))
  const journal=[[0,'ocean',0]]
  function input(key){
    assert.ok(order(s,key,null),'command '+key+' seed '+seed)
    journal.push([s.time,key,null])
  }
  input('fire')
  let first,last,held=0,open=0,canHold=false,copy
  function check(x,r,name){
    const gap=distance(x,vessel)-r
    if(min[name]===undefined||gap<min[name].metres)min[name]={seed,metres:gap,time:s.time}
    if(gap<0)throw Error(name+' overlap seed '+seed+' at '+s.time)
  }
  while(!s.result){
    const prior=s.time
    step(s);respond(s)
    assert.equal(s.time,prior+1)
    if(copy){step(copy);respond(copy)}
    if(!s.result&&b.lastOwn===s.time&&!b.pumping){
      const job=b.patch?'pump':'patch'
      input(job)
      if(copy)assert.ok(order(copy,job,null))
    }
    const w=b.sweep
    if(w){
      const lane=w.lane,g=t[lane],inside=distance(vessel,g)<=g.radius
      const transit=lane==='main'&&occupied(t,s.time)
      assert.equal(inside,escortAt(s,lane))
      assert.equal(inside,s.time>=w.enter&&s.time<w.clear)
      assert.ok(!(inside&&transit),'overlapping closures seed '+seed)
      if(inside){first??=s.time;last=s.time;held++}
      if(s.time>=w.clear){
        assert.ok(w.done&&!inside)
        stats.observedPostExitTicks++
        open=transit?0:open+1
        if(open===g.hold)canHold=true
      }
      // Sample both an active crossing and the first clear tick across seeds.
      const checkpoint=seed%3===0&&w.clear<s.deadline?w.clear:w.enter
      if(s.time===checkpoint){
        assert.ok(Number.isInteger(checkpoint))
        const restored=decodeBattle(encodeBattle(s,journal))
        assert.deepEqual(restored.state,s)
        copy=restored.state
        stats.replays++
      }
    }
    const phase=w?.done?' after exit':' before exit'
    for(const {x,r} of others)check(x,r,(x.role==='Traffic'?'Transit':'other contacts')+phase)
    for(const h of s.hazards)check(h,h.radius+ownRadius,'banks'+phase)
    for(const m of b.convoy.members)check(m,ownRadius,'convoy centers'+phase)
  }
  assert.equal(s.time,s.deadline)
  assert.deepEqual(copy,s)
  const w=b.sweep
  assert.equal(first,w.enter)
  assert.equal(last+1,Math.min(s.deadline+1,w.clear))
  const key=side+' '+w.lane
  const row=groups[key]??={count:0,entered:[],heldTicks:[],scheduledExit:[],released:0}
  row.count++
  row.entered.push(first);row.heldTicks.push(held);row.scheduledExit.push(w.clear)
  if(w.done){
    row.released++
    stats.released++
    if(canHold)stats.clearForHold++
    else stats.insufficientTime++
  }else stats.stillHeld++
}
for(const row of Object.values(groups))for(const key of ['entered','heldTicks','scheduledExit']){
  row[key]=[Math.min(...row[key]),Math.max(...row[key])]
}
for(const x of Object.values(min))x.metres=Number(x.metres.toFixed(2))
console.log(JSON.stringify({stats,groups,min},null,2))
assert.equal(stats.replays,n)
if(n>=256)assert.equal(Object.keys(groups).length,4)
