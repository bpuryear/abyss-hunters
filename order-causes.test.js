import test from 'node:test'
import assert from 'node:assert/strict'
import {decodeBattle} from './single-check.js'
import {watchEntries} from './watch-history.js'

// Version 114 journals from before Watch named the cancelled round.
function continuePatrol(kind,standDown,checksum){
  const orders=[[0,'ocean207-2',0,'manual'],[0,'survey','Sonar'],[12,'select','C05']]
  if(kind)orders.push([12,'prepare',kind])
  if(standDown)orders.push([191,'prepare','cancel'])
  // Force even the 03:12 cancellation out of the 32-line log by Puffin's departure.
  for(let t=192;t<=198;t++)orders.push([t,'selectExit',null])
  const raw=JSON.stringify([114,7,14400,orders,checksum])
  const {state,review}=decodeBattle(raw,'raider')
  assert.equal(state.time,14400)
  assert.equal(review.length,14401)
  assert.ok(!state.log.some(line=>/cancelled|stood down/i.test(line)))
  const b=state.battle
  assert.equal(b.prepared,undefined)
  assert.equal(b.ammo,6)
  assert.deepEqual(b.wake.stock,[3,2,1])
  assert.equal(b.career.heavySpent,false)
  assert.ok(!b.vlsSpent)
  assert.deepEqual(b.career.engagements,[])
  const {lines,times}=watchEntries(state,state.time,review)
  assert.ok(!lines.some(line=>line.includes(' launched')))
  assert.deepEqual(times.filter((_,i)=>lines[i]==='Kelda · Sonar report expired (issued 00:12)'),[192])
  return lines.flatMap((line,i)=>/cancelled|stood down/i.test(line)?[[times[i],line]]:[])
}

for(const [kind,name,expiry,manual] of [
  ['single','Single torpedo',922508179,1207508951],
  ['heavy','Heavy torpedo',156665676,4175937982],
  ['vls','VLS',2345607236,2750144806]
]){
  for(const standDown of [false,true]){
    const cause='Kelda · '+name+(standDown?' stood down by captain':' cancelled · report expired')
    test('four-hour Continue retains one cause in full Watch for '+cause,()=>{
      const rows=continuePatrol(kind,standDown,standDown?manual:expiry)
      assert.deepEqual(rows,[[standDown?191:192,cause+'. Round retained.']])
    })
  }
}

test('an expired Sonar report alone creates no weapon cancellation in full Watch',()=>{
  assert.deepEqual(continuePatrol(null,false,293397343),[])
})
