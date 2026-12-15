import {test} from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {dutyEvent,dutyText} from './patrol-duty.js'

test('A late ship changes the consequence of departing at three minutes',()=>{
  const s=startEncounter(159,true,0,true,'berth','auto')
  while(s.time<180){
    step(s)
    if(s.time===60)order(s,'speed',0)
  }
  assert.match(dutyEvent(s),/late/)
  assert.match(dutyText(s),/04:00/)
  const held=structuredClone(s)
  order(s,'speed',16)
  while(!s.result&&s.time<240)step(s)
  assert.equal(s.result,'loss')
  assert.match(s.reason,/left the 900 m station/)
  while(held.time<240&&!held.result)step(held)
  assert.equal(held.battle.secured,240)
  assert.match(dutyEvent(held),/Shore watch/)
  step(held)
  assert.equal(dutyEvent(held),'')
})

test('Port hold leaves opening traffic unchanged, changes real movement then releases Bergen',()=>{
  const [a,b]=['berth','queue'].map(mode=>startEncounter(1987,true,0,true,mode,'auto'))
  const ship=s=>s.battle.convoy.members[1]
  while(a.time<59){step(a);step(b)}
  assert.deepEqual(ship(a),ship(b))
  step(a);step(b)
  assert.equal(ship(b).job,'Port hold')
  assert.ok(ship(a).speed>ship(b).speed)
  order(a,'speed',0)
  while(a.time<180){step(a);step(b)}
  assert.ok(ship(b).y<b.battle.duty.line)
  assert.equal(ship(b).speed,0)
  assert.equal(a.battle.duty.arrived,134)
  assert.match(dutyEvent(a),/transferred/)
  assert.match(dutyEvent(b),/Departure confirmed/)
  step(b)
  assert.ok(ship(b).speed>0)
})
