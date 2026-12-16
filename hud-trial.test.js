import {test} from 'node:test'
import assert from 'node:assert/strict'
import {plan} from './tools/hud-trial/plan.mjs'

test('each HUD gets five first looks and equal save and clock conditions',()=>{
  const sessions=Array.from({length:10},(_,i)=>plan(i+1))
  for(const run of sessions){
    assert.equal(run.length,8)
    assert.notEqual(run[0].save,run[1].save)
    assert.notEqual(run[0].running,run[1].running)
    for(const build of [0,1]){
      assert.deepEqual(run.filter(t=>t.build===build).map(t=>t.task).sort(),['decline','history','look','speed'])
    }
  }
  for(const build of [0,1]){
    const looks=sessions.flat().filter(t=>t.task==='look'&&t.build===build)
    assert.equal(looks.filter(t=>t.running).length,5)
    assert.equal(looks.filter(t=>t.save==='repair').length,5)
    for(const task of ['look','history','speed','decline'])
      assert.equal(sessions.filter(run=>run.find(t=>t.task===task).build===build).length,5)
  }
  for(const slot of [0,11,3.5])assert.throws(()=>plan(slot),RangeError)
})
