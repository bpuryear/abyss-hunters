import test from 'node:test'
import assert from 'node:assert/strict'
import {campaignSeeds,canVolunteer} from './captain-calendar.js'
import {prepareDeparture} from './captain-flow.js'
import {startCareerPatrol} from './captain-patrol.js'
import {newCaptain,nextCaptain,saveCaptain,loadCaptain,settleCaptain,endCaptain} from './captain-save.js'
import {serviceLedger} from './captain-review.js'
import {serviceHistory} from './captain-timeline.js'
import {record} from './single-check.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

function slot(){
  let raw=null
  return {getItem:()=>raw,setItem:(_,value)=>{raw=value}}
}
function run(c,store){
  let {state:s,inputs}=prepareDeparture(c)
  function checkpoint(){
    const saved=saveCaptain(c,s,inputs,store.getItem(),store)
    assert.ok(saved.ok,saved.reason)
    const {replay}=loadCaptain(store)
    assert.deepEqual(replay.state,s)
    s=replay.state
    inputs=replay.inputs
  }
  checkpoint()
  return {
    get state(){return s},
    checkpoint,
    act(key,value){order(s,key,value);record(inputs,s,key,value)},
    advance(until){while(!s.result&&s.time<until){step(s);respond(s)}},
    port(){
      assert.equal(s.result,'win')
      assert.ok(settleCaptain(c,s,store.getItem(),store).ok)
      return loadCaptain(store).career
    }
  }
}

for(const seed of campaignSeeds)test('Seed '+seed+' · actual passage decides the responder and next sailing',()=>{
  for(const linden of [false,true])for(const divert of [false,true]){
    const store=slot(),p=run(newCaptain('Reid','free',seed,linden),store)
    assert.equal(p.state.targetHeading,linden?22:338)
    assert.equal(p.state.goal.name,linden?'East exit':'West exit')
    if(divert)p.act('heading',linden?338:22)
    p.advance(180)
    p.checkpoint()
    p.advance(1200)
    const helped=linden!==divert
    assert.equal(p.state.battle.career.ferry.responder,helped?'Sable':seed===8?'none':'Lark')
    p.act('guide')
    p.advance(4000)
    const c=p.port()
    assert.equal(serviceLedger(c).assigned,0)
    assert.equal(serviceLedger(c).assisted,Number(helped))
    assert.equal(!!nextCaptain(c,'onward'),helped&&seed!==8)
    assert.equal(!!nextCaptain(c,'survey'),!helped&&seed===8)
    assert.equal(serviceHistory(c)[0].place,linden?'Linden Roads':'West Sound')
    assert.match(serviceHistory(c)[0].detail,linden?/Linden Roads/:/West Sound/)
  }
})

test('Two free departures retain independent area choices and manual exit changes',()=>{
  for(const first of [true,false]){
    const store=slot(),p=run(newCaptain('Reid','free',8,first),store)
    p.advance(1200)
    p.act('guide')
    p.advance(3000)
    const next=nextCaptain(p.port(),'explore',!first)
    const q=run(next,store)
    q.advance(180)
    assert.equal(canVolunteer(q.state),!first)
    q.act('selectExit')
    q.checkpoint()
    assert.equal(q.state.goal.name,first?'East exit':'West exit')
    assert.equal(q.state.targetHeading,first?338:22)
    assert.ok(!q.state.battle.career.survey)
    q.act('speed',0)
    q.advance(2700)
    assert.equal(q.state.result,'ceasefire')
    const final=endCaptain(next,q.state,store.getItem(),store)
    assert.ok(final.ok)
    const c=loadCaptain(store).career
    assert.equal(serviceLedger(c).assisted,Number(first))
    const history=serviceHistory(c)
    assert.match(history[0].detail,first?/Linden Roads/:/West Sound/)
    assert.equal(history.find(e=>e.title==='Second departure').place,first?'West Sound':'Linden Roads')
  }
})

test('Old West journal keeps its helm. Areas cannot override assignments or the wrong journal.',()=>{
  const store=slot(),old=newCaptain('Reid','free'),legacy=startCareerPatrol('free')
  assert.ok(saveCaptain(old,legacy,[[0,'ocean207-2',0,'manual']],null,store).ok)
  assert.equal(loadCaptain(store).replay.state.targetHeading,36)
  assert.equal(newCaptain('Reid','ferry',7,true),null)
  assert.throws(()=>startCareerPatrol('replacement',false,7,false,true))
  const east=prepareDeparture(newCaptain('Reid','free',7,true))
  assert.equal(saveCaptain(old,east.state,east.inputs,store.getItem(),store).ok,false)
  assert.equal(loadCaptain(store).replay.state.targetHeading,36)
})
