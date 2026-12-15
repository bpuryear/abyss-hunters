import assert from 'node:assert/strict'
import test from 'node:test'
import {civilianReport} from './civilian-report.js'
import {initGroundTrack} from './surface-motion.js'

test('motion report separates bow, ground track and surface set without sharing state',()=>{
  const member={id:'x',name:'Liner',kind:'liner',x:0,y:0,speed:1,heading:359.99,job:'Under way'}
  const group={members:[member],flow:{x:.514444,y:0},get service(){throw Error('private')}}
  const s={x:0,y:0,battle:{convoy:group}}
  initGroundTrack(member,group.flow)
  const first=civilianReport(s,'x')
  assert.deepEqual(first.motion,{heading:'000°',track:'045°',speed:'1.4 kn',set:'090°',drift:'1.0 kn'})
  member.speed=0
  initGroundTrack(member,group.flow)
  assert.equal(civilianReport(s,'x').motion.track,'090°')
  group.flow.x=0
  initGroundTrack(member,group.flow)
  const still=civilianReport(s,'x')
  assert.equal(still.motion.track,'—')
  assert.equal(still.motion.set,'—')
  assert.equal(first.motion.speed,'1.4 kn')
  assert.equal(first.motion.track,'045°')
  delete group.flow
  assert.equal(civilianReport(s,'x').motion,undefined)
})
