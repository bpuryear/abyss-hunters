import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {decodeBattle} from './single-check.js'
import {step} from './sim.js'
import {reviewFrame,passageWaits,holdLosses} from './review.js'

test('385 · ordinary closed-circle delay is visible even if no hold credit was lost',()=>{
  const {state,review}=decodeBattle(readFileSync(new URL('./docs/evidence/core97/wait.txt',import.meta.url),'utf8'))
  step(state)
  review.push(reviewFrame(state))
  assert.equal(state.result,'win')
  assert.deepEqual(holdLosses(review),[])
  assert.deepEqual(passageWaits(review),[{start:978,end:1164,seconds:187,gate:'Outer reach'}])
  assert.equal(review[1165].hold,1)
  assert.equal(review[1176].hold,12)
})

test('off-site closures, approach before unlocking, interrupted visits, route changes and final tick',()=>{
  const closed={x:9,y:0,gx:0,gy:0,radius:9,passage:'Closed',gate:'North passage'}
  const frames=[{}, {x:10},{passage:'Locked'},{},{},{x:10},{},{gate:'Outer reach'}]
    .map((patch,time)=>({...closed,time,...patch}))
  const before=structuredClone(frames)
  assert.deepEqual(passageWaits(frames),[
    {start:3,end:4,seconds:2,gate:'North passage'},
    {start:6,end:6,seconds:1,gate:'North passage'},
    {start:7,end:7,seconds:1,gate:'Outer reach'}
  ])
  assert.deepEqual(frames,before)
  assert.deepEqual(passageWaits([]),[])
})
