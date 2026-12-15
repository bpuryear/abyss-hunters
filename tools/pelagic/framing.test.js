import test from 'node:test'
import assert from 'node:assert/strict'
import {frameAdvice} from './framing.js'
test('first roll accepts standard views, challenge roll asks for a second composition',()=>{
 const initial=[-1.2,-.82,-1.36,-1.38]
 for(const [i,yaw] of initial.entries()){
   assert.equal(frameAdvice(i,0,yaw,-.13,1),'')
   assert.ok(frameAdvice(i,1,yaw,-.13,1))
   for(const z of [.55,2.2])assert.ok(frameAdvice(i,0,yaw,-.13,z))
   assert.ok(frameAdvice(i,0,yaw,1.1,1))
 }
 for(const [i,[yaw,pitch,zoom]] of [[1.2,-.37,1],[.62,0,1],[1.57,0,1],[1.41,-.1,.8]].entries()){
   for(const sign of [-1,1])assert.equal(frameAdvice(i,2,sign*yaw,pitch,zoom),'')
 }
})
