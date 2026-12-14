import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sceneClock,publicFrame,exteriorPose} from './playback.js'

test('long pauses and backwards frame stamps cannot advance scene time',()=>{
  const t=sceneClock()
  assert.equal(t.advance(250,false),.25)
  for(let i=0;i<300;i++)assert.equal(t.advance(16,true),.25)
  assert.equal(t.advance(-100,false),.25)
  assert.equal(t.advance(750,false),1)
  t.reset()
  assert.equal(t.advance(0,false),0)
})
test('interpolation follows shortest heading arc and keeps current disclosures',()=>{
  const s={x:1,y:3,speed:8,heading:359,depth:6,battle:{},world:{hidden:1}}
  s.contacts=[{...s,id:'C04',heading:1},{...s,id:'C02'}]
  const prev=publicFrame(s)
  assert(!('world' in prev))
  s.heading=1;s.x=9
  s.contacts=[{...s.contacts[0],heading:359,name:'Changed'},{...s.contacts[1],id:'C03'}]
  const original=structuredClone(s)
  const view=exteriorPose(prev,s,.5)
  assert.equal(view.heading,0)
  assert.equal(view.contacts[0].heading,0)
  assert.equal(view.x,5)
  assert.equal(view.contacts[0].name,'Changed')
  assert.deepEqual(view.contacts.map(c=>c.id),['C04','C03'])
  assert.deepEqual(s,original)
})
