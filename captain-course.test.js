import test from 'node:test'
import assert from 'node:assert/strict'
import {campaignSeeds,reliefScheduled} from './captain-calendar.js'
import {prepareDeparture} from './captain-flow.js'
import {newCaptain,nextCaptain,saveCaptain,loadCaptain} from './captain-save.js'
import {record} from './single-check.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

function atPort(seed,helped=false){
  return {...newCaptain('Reid','free',seed),calendar:'1984-06-18T06:14:00Z',
    portReport:{time:840,mission:'free',responder:helped?'Sable':'none',
      at:helped?450:null,reliefAvailable:reliefScheduled(seed)}}
}

function reload(career,{state,inputs}){
  let raw=null
  const store={getItem:()=>raw,setItem:(_,value)=>{raw=value}}
  const saved=saveCaptain(career,state,inputs,null,store)
  assert.ok(saved.ok,saved.reason)
  const {replay}=loadCaptain(store)
  assert.deepEqual(replay.state,state)
  assert.deepEqual(replay.inputs,inputs)
  return replay
}

// Both starts get the same manual speed order on entering a low-speed site.
function approach({state:s,inputs},slow=true){
  const {ferry,pickup,survey}=s.battle.career
  const site=ferry??pickup??survey
  const limit=survey?4:site.maxSpeed
  while(!s.result&&!site.at&&s.time<site.due){
    if(slow&&limit&&Math.hypot(s.x-site.x,s.y-site.y)<=site.radius){
      assert.equal(s.speed,9)
      order(s,'speed',limit)
      record(inputs,s,'speed',limit)
      slow=false
    }
    step(s)
    respond(s)
  }
  assert.equal(s.result,null)
  if(ferry&&ferry.responder!=='Sable')return null
  if(site.at)assert.equal(s.speed,limit??9)
  return site.at??null
}

for(const seed of campaignSeeds){
  const port=atPort(seed)
  const trials=[['ferry',22],['replacement',334]]
  if(reliefScheduled(seed))trials.push(['onward',22])
  if(seed===8)trials.push(['survey',22])
  if(seed===10)trials.push(['recovery',323])
  for(const [mission,heading] of trials)test('Seed '+seed+' · opening course for '+mission,()=>{
    const c=mission==='ferry'?newCaptain('Reid',mission,seed):nextCaptain(atPort(seed,mission==='onward'),mission)
    const original=prepareDeparture(c),planned=prepareDeparture(c,true)
    assert.equal(original.state.targetHeading,36)
    assert.deepEqual(original.inputs,[[0,'ocean207-2',0,'manual']])
    assert.deepEqual(planned.state,{...original.state,targetHeading:heading})
    assert.deepEqual(planned.inputs,[...original.inputs,[0,'heading',heading]])

    const run=reload(c,planned)
    const before=approach(original),after=approach(run)
    assert.ok(after>0)
    if(mission==='survey')assert.ok(before>after)
    else assert.equal(before,null)
    if(mission==='survey'||mission==='recovery')assert.equal(approach(prepareDeparture(c,true),false),null)
    reload(c,run)

    // Replace the order while paused, then sail the original track.
    order(planned.state,'heading',36)
    record(planned.inputs,planned.state,'heading',36)
    assert.equal(approach(reload(c,planned)),before)
  })

  test('Seed '+seed+' · assigned courses leave both free departures unchanged',()=>{
    for(const linden of [true,false]){
      for(const c of [newCaptain('Reid','free',seed,linden),nextCaptain(port,'explore',linden)]){
        assert.deepEqual(prepareDeparture(c,true),prepareDeparture(c))
        assert.equal(prepareDeparture(c).state.targetHeading,linden?22:338)
      }
    }
  })
}
