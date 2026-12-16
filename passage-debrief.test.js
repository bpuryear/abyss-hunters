import test from 'node:test'
import assert from 'node:assert/strict'
import {create,nextPatrol} from './sim.js'
import {passageResult,previousPassage} from './operations.js'

const arrival={...create(),time:1800,phase:'escape',hull:63.75,repairs:1,rescued:6,result:'win'}

test('only completed returns confirm a rescue and its effect on the next patrol',()=>{
  const lost=passageResult({...arrival,result:'loss',hull:0},'Lost')
  assert.match(lost,/6 taken aboard · return unconfirmed/)
  assert.match(lost,/Recovered · undelivered/)
  assert.match(lost,/100% → 0%/)
  assert.doesNotMatch(lost,/returned safely|Next patrol/)
  const win=passageResult(arrival,'Damaged')
  assert.match(win,/6 returned safely/)
  assert.match(win,/45 s/)
  assert.match(win,/100% → 63.75%/)
  assert.match(passageResult({...arrival,rescued:0},'Damaged'),/60 s/)
})

test('an incomplete escort records actual surveys and the cost of this sailing',()=>{
  for(const mode of ['rush','yard']){
    const s=nextPatrol(arrival,mode)
    s.operation.leg=2
    s.result='loss'
    s.log=['Orla escorted']
    s.repairs--
    s.hull=42
    const html=passageResult(s,'Critical')
    assert.match(html,/2 of 2/)
    assert.match(html,/No escort/)
    assert.doesNotMatch(html,/Orla escorted/)
    assert.ok(html.includes(mode==='yard'?'100% → 42%':'63.75% → 42%'))
    assert.ok(html.includes(mode==='yard'?'1 · 2 left':'1 · 0 left'))
  }
})

test('defeat only offers a strictly earlier save for the same series and departure',()=>{
  const prior=nextPatrol(arrival,'rush')
  const failed={...prior,time:302,result:'loss'}
  assert.ok(previousPassage(failed,prior))
  for(const other of [null,create(),nextPatrol(arrival,'yard'),nextPatrol({...arrival,hull:100},'rush'),
    {...prior,time:302},{...prior,time:303},{...prior,result:'loss'},{...prior,battle:{}},{...prior,seed:1}]){
    assert.equal(previousPassage(failed,other),false)
  }
  assert.equal(previousPassage(arrival,create()),false)
  assert.equal(previousPassage({...arrival,result:'loss'},create()),true)
})
