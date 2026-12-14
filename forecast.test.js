import test from 'node:test'
import assert from 'node:assert/strict'
import {create,order,step,forecast} from './sim.js'

test('six-minute plot matches the helm through a turn with no hidden information',()=>{
  const s=create()
  order(s,'heading',307)
  order(s,'speed',22)
  const {world,...view}=s
  const before=structuredClone(view)
  const {points}=forecast(view)
  assert.deepEqual(view,before)
  for(const p of points){
    for(let i=0;i<5;i++)step(s)
    assert.equal(s.x,p.x)
    assert.equal(s.y,p.y)
  }
})
test('plot warns before grounding and clears when the crew orders a safe depth',()=>{
  const s=create()
  Object.assign(s,{x:4850,y:-1000,heading:0,targetHeading:0})
  const {warning}=forecast(s)
  assert.equal(warning.name,'Black Ridge')
  assert.equal(warning.limit,25)
  const corrected=structuredClone(s)
  while(!s.damage&&s.time<360)step(s)
  assert.equal(s.time,warning.t)
  order(corrected,'depth',20)
  assert.equal(forecast(corrected).warning,undefined)
})
