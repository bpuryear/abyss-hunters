import test from 'node:test'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {record} from './single-check.js'
import {startCareerPatrol} from './captain-patrol.js'
import {newCaptain,settleCaptain,saveCaptain,loadCaptain,nextCaptain,stayCaptain,waitCaptain,endCaptain} from './captain-save.js'
import {campaignHistory} from './captain-timeline.js'
import {serviceLedger} from './captain-review.js'
import {eastReserved} from './captain-calendar.js'

function storage(){
  let raw=null
  return {getItem:()=>raw,setItem:(k,v)=>{raw=v}}
}
const fixtures={}
const captain=newCaptain('Sam Reid','ferry')
function verify(c,time){
  const ledger=serviceLedger(c)
  assert.equal(ledger.entries.length,1)
  assert.equal(ledger.returns,1)
  assert.equal(ledger.completed,0)
  assert.equal(ledger.assisted,0)
  assert.equal(ledger.seaSeconds,time)
  assert.equal(ledger.commandSeconds,Math.max(time,89100))
  const history=campaignHistory(c)
  assert.deepEqual(history.filter(e=>e.title==='Return to Faslane').map(e=>e.second),[time])
  assert.deepEqual(history.filter(e=>e.title==='Reykjavík accord').map(e=>e.second),[89100])
  assert.equal(history.at(-1).second,Math.max(time,89100))
  assert.ok(!history.some(e=>e.title==='Second departure'))
  assert.match(history.find(e=>e.second===89100&&e.source==='Elsewhere').detail,time>89100?/at sea/:/in Faslane/)
}

// Controlled return times isolate the port transaction. The long run below
// obtains its win from the simulation without setting a result.
test('A first return may use the 06:00 departure only through the scheduled second',()=>{
  for(const time of [86399,86400,86401,89099,89100,89101,172801]){
    const store=storage(),s=startCareerPatrol('ferry')
    while(s.time<900){step(s);respond(s)}
    s.time=time
    s.result='win'
    const arrival=settleCaptain(captain,s,null,store)
    assert.ok(arrival.ok)
    fixtures[time]=arrival.raw
    const {career,ended}=loadCaptain(store)
    assert.equal(!!ended,time>=89100)
    assert.equal(!!nextCaptain(career,'replacement'),time<=86400)
    assert.equal(!!nextCaptain(career,'explore'),time<=86400)
    assert.equal(Date.parse(career.calendar)-Date.parse(captain.calendar),time*1000)
    if(!ended){
      if(time>86400)assert.equal(stayCaptain(career,arrival.raw,store).ok,false)
      const wait=(time<=86400?stayCaptain:waitCaptain)(career,arrival.raw,store)
      assert.ok(wait.ok)
      const waiting=loadCaptain(store).career
      assert.ok(Date.parse(waiting.calendar)>=Date.parse(career.calendar))
      assert.ok(endCaptain(waiting,null,wait.raw,store).ok)
    }
    verify(loadCaptain(store).career,time)
  }
})

test('Seed 7 saves through 24 hours, returns at 07:15:48 and retains one service entry',()=>{
  const store=storage(),s=startCareerPatrol('ferry'),inputs=[[0,'ocean207-2',0,'manual']]
  function helm(key,n){order(s,key,n);record(inputs,s,key,n)}
  function advance(t){while(!s.result&&s.time<t){step(s);respond(s)}}
  assert.ok(saveCaptain(captain,s,inputs,null,store).ok)
  helm('speed',0)
  for(const time of [86399,86400,86401]){
    advance(time)
    if(time===86400){
      helm('speed',16)
      steer()
    }
    const saved=saveCaptain(captain,s,inputs,store.getItem(),store)
    assert.ok(saved.ok,saved.reason)
    const loaded=loadCaptain(store)
    assert.equal(Date.parse(loaded.career.calendar)-Date.parse(captain.calendar),time*1000)
    assert.deepEqual(loaded.replay.state,s)
    assert.deepEqual(loaded.replay.inputs,inputs)
  }
  function steer(){
    const bearing=Math.atan2(s.goal.x-s.x,s.goal.y-s.y)*180/Math.PI
    helm('heading',(Math.round(bearing)+360)%360)
  }
  advance(86700)
  while(!s.result&&s.time<90947){
    assert.equal(eastReserved(s),s.time>=88200&&s.time<88500)
    steer()
    advance(Math.min(s.time+300,90947))
  }
  assert.equal(s.time,90947)
  if(process.env.LATE_SEA){
    const sea=saveCaptain(captain,s,inputs,store.getItem(),store)
    assert.ok(sea.ok)
    writeFileSync(process.env.LATE_SEA,JSON.stringify(sea.raw)+'\n')
  }
  advance(90948)
  assert.equal(s.result,'win')
  assert.equal(s.time,90948)
  const prior=store.getItem()
  const failed=settleCaptain(captain,s,prior,{...store,setItem:()=>{throw Error('quota')}})
  assert.equal(failed.reason,'storage')
  assert.equal(store.getItem(),prior)
  const arrival=settleCaptain(captain,s,prior,store)
  assert.ok(arrival.ok)
  assert.equal(settleCaptain(captain,s,prior,store).reason,'changed')
  const final=loadCaptain(store)
  assert.ok(final.ended)
  assert.equal(final.raw,arrival.raw)
  assert.equal(final.career.calendar,'1984-06-19T07:15:48Z')
  verify(final.career,90948)
  assert.equal(endCaptain(final.career,null,arrival.raw,store).ok,false)
  fixtures[90948]=final.raw
  if(process.env.LATE_FIXTURES)writeFileSync(process.env.LATE_FIXTURES,JSON.stringify(fixtures,null,2)+'\n')
})

test('A late first return cannot accept an expired survey or repeat passenger credit',()=>{
  for(const helped of [true,false]){
    const store=storage(),s=startCareerPatrol('free',false,8)
    order(s,'heading',helped?22:36)
    while(s.time<900){step(s);respond(s)}
    s.time=90948
    s.result='win'
    const result=settleCaptain(newCaptain('Lee','free',8),s,null,store)
    assert.ok(result.ok)
    const {career}=loadCaptain(store)
    assert.equal(career.portReport.responder,helped?'Sable':'none')
    assert.equal(nextCaptain(career,'survey'),null)
    assert.equal(serviceLedger(career).assisted,Number(helped))
    assert.equal(serviceLedger(career).entries.length,1)
    const events=campaignHistory(career)
    assert.equal(events.filter(e=>e.title==='Passengers aboard').length,Number(helped))
    assert.equal(events.filter(e=>e.title==='Morrow stayed at Linden Roads').length,Number(!helped))
    assert.ok(!events.some(e=>e.title==='Morrow sailed'))
  }
})
