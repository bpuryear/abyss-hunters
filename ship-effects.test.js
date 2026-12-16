import assert from 'node:assert/strict'
import test from 'node:test'
import {Object3D,Scene} from 'three'
import {shipEffects} from './ship-effects.js'

test('restoring the same ship earlier restarts its effect without another draw object',()=>{
  const scene=new Scene(),model=new Object3D(),update=shipEffects(scene)
  const ship={hit:50,loss:1,length:123}
  const frame=(wall,tick)=>update(model,ship,wall,900,0,tick)
  const old=frame(0,60)
  assert.ok(old<.001)
  // Routine visibility clearing must preserve the existing effect's age.
  update(null,null,0,900,0,50)
  assert.equal(frame(0,50),old)
  update.reset()
  assert.equal(scene.children[0].visible,false)
  assert.equal(frame(0,50),1)
  assert.equal(scene.children.length,1)
  update.reset()
  assert.equal(frame(0,60),old)
})
