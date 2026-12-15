import test from 'node:test'
import assert from 'node:assert/strict'
import {crewDrill,record,retryAt} from './single-check.js'
import {crewNotes,crewRows} from './crew-history.js'
import {reviewFrame} from './review.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

function incident(orders){
  const {state:s,inputs,review}=crewDrill()
  while(!s.result){
    for(const [time,key,value] of orders){
      if(time!==s.time)continue
      assert.ok(order(s,key,value))
      record(inputs,s,key,value)
    }
    step(s)
    respond(s)
    review.push(reviewFrame(s))
  }
  const events=review.map((f,i)=>crewNotes(review[i-1],f,review[i+1]))
  const retry=i=>retryAt(s,inputs,review[i])
  return {review,events,retry}
}

test('After loss, retry at the crew decision precedes the first second on Stores',()=>{
  const {review,events,retry}=incident([[183,'support',2]])
  assert.deepEqual(events[183],['Workshop water hold','Ordered Stores'])
  assert.equal(retry(183).state.battle.support.active,0)
  assert.deepEqual(retry(184).state.battle.support.progress,[3,0,1])
  assert.deepEqual(events[198],[])
  assert.deepEqual(events[199],['Workshop now 1s short'])
  assert.deepEqual(events[213],['Workshop reopened'])
  assert.equal(review[213].completed[2],true)
  assert.deepEqual(events[261],[])
  assert.equal(retry(261),null)
  assert.doesNotMatch(crewRows(review[261].crew,true),/Ready|Working|Saved/)
})

test('Quarters completion and the next order share the same retry boundary',()=>{
  const {review,events,retry}=incident([[183,'support',1],[183,'pump',null],[198,'support',0]])
  assert.deepEqual(events[198],['Workshop reopened','Ordered Workshop'])
  assert.equal(review[198].completed[1],true)
  assert.equal(retry(198).state.battle.support.active,-1)
  assert.equal(retry(199).state.battle.support.progress[0],4)
  assert.equal(review[240].completed[0],true)
  assert.equal(retry(240).state.repairs,3)
})

test('A last second of work can begin and finish between idle samples',()=>{
  const c={active:-1,left:1,progress:[44,15,0],rooms:[0,0,0]}
  const f={crew:c},g={crew:{...c,left:0,progress:[45,15,0]}}
  assert.deepEqual(crewNotes(f,f,g),['Ordered Workshop'])
  assert.deepEqual(crewNotes(f,g),[])
})
