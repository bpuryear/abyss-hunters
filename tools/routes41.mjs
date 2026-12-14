// Paired regression on published game inputs from passage40.mjs, same crew orders on both maps.
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const load=name=>import(resolve(name+'.js'))
const {startEncounter}=await load('planner')
const {step,order,forecast}=await load('sim')
const {assignWatch,respond}=await load('combat-watch')
const {laneReadout}=await load('watch-line')
const {occupied,transitConflict}=await load('traffic')
const {escortAt}=await load('crossing')
for(const mode of [true,'ocean']){
 const possible=new Set()
 for(const outer of [false,true]){
 const stats={mode,outer,won:0,lost:[],late:0,neverEntered:0,blockedDuringHold:0,hiddenScheduledClosures:0,labelMismatch:0,lateInbound:0,margin:Infinity,short:0}
 for(let seed=1;seed<=256;seed++){
  const s=startEncounter(seed,outer,0,true,mode),b=s.battle,t=b.traffic,lane=outer?'alternate':'main'
  assert.ok(assignWatch(s,'patch'))
  if(!b.guided)order(s,'guide')
  const f=forecast(s)
  if(!f.arrival||f.arrival+s.goal.hold-1>s.deadline)stats.late++
  assert.ok(order(s,'fire'))
  let entered=false,blocked=false
  while(!s.result){
    step(s);respond(s)
    if(b.pending===0&&b.ammo===5&&!s.result)assert.ok(order(s,'fire'))
    if(b.sweep&&s.time===b.sweep.enter-1&&b.sweep.clear>s.deadline)stats.lateInbound++
    if(s.time===40&&!outer&&s.time<t.closes&&b.sweep?.lane==='main'&&b.sweep.enter>t.opens&&!laneReadout(s,lane).text.toLowerCase().includes('transit')){if(!b.bluewater||!transitConflict(s,forecast(s).arrival)){stats.hiddenScheduledClosures++;if(stats.hiddenScheduledClosures===1)console.log(seed, t.closes,t.opens,laneReadout(s,lane))}}
    const closed=escortAt(s,lane)||(!outer&&occupied(t,s.time))
    const inside=Math.hypot(s.x-s.goal.x,s.y-s.goal.y)<=s.goal.radius
    if(!!laneReadout(s,lane).closed!==closed)stats.labelMismatch++
    if(inside){entered=true;if(closed)blocked=true}
  }
  if(!entered)stats.neverEntered++
  if(blocked)stats.blockedDuringHold++
  if(s.result==='win'){
    possible.add(seed)
    stats.won++
    stats.margin=Math.min(stats.margin,s.deadline-s.time)
    if(s.deadline-s.time<15)stats.short++
  }else stats.lost.push(seed)
 }
 console.log(JSON.stringify(stats))
 }
 console.log('no wins on either route',Array.from({length:256},(_,i)=>i+1).filter(seed=>!possible.has(seed)))
}
