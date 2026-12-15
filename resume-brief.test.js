import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {resumeBrief} from './resume-brief.js'
import {order} from './sim.js'
import {clock} from './operations.js'

test('regional recap follows the published window and leaves the boat untouched',()=>{
  for(let i=0;i<4;i++){
    const s=startEncounter(1987,false,0,true,'ocean199-'+i)
    const {closes,opens}=s.battle.traffic
    for(const [time,expected] of [[closes-1,'East closes in 00:01'],[closes,'East reopens in '+clock(opens-closes)],[opens,'East open']]){
      s.time=time
      const before=structuredClone(s)
      assert.ok(resumeBrief(s).window.startsWith(expected))
      assert.deepEqual(s,before)
    }
  }
  assert.equal(resumeBrief(startEncounter(1987,false,0,true,'ocean160')),null)
})

test('saved orders reflect live work and exclude rejected speed changes',()=>{
  const s=startEncounter(1987,false,0,true,'ocean199-2')
  order(s,'speed',12)
  assert.match(resumeBrief(s).orders,/Speed 12 kn/)
  assert.notEqual(s.speed,12)
  order(s,'survey','Visual')
  assert.equal(resumeBrief(s).status,'Report in 12s')
  s.hull=90
  order(s,'repair')
  order(s,'speed',17)
  assert.match(resumeBrief(s).orders,/Speed 0 kn/)
  assert.match(resumeBrief(s).status,/Stay stopped/)
  s.battle.repairResume=true
  assert.match(resumeBrief(s).status,/16 kn queued/)
})
