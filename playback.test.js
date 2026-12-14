import {test} from 'node:test'
import assert from 'node:assert/strict'
import {recordStern,sternAt} from './stern.js'
import {sceneClock,publicFrame,exteriorPose,poseBuffer} from './playback.js'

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

import {cameraEvent} from './playback.js'
test('exterior events fire once, with own ship first and no switch at debrief',()=>{
  const battle={lastOwn:39,lastFoe:24,sunk:true,ended:102}
  const events=Array.from({length:110},(_,i)=>cameraEvent({time:i+1,battle})).filter(Boolean)
  assert.deepEqual(events,[{id:'C04'},{id:null},{id:'C04'}])
  assert.deepEqual(cameraEvent({time:39,battle:{...battle,lastFoe:39}}),{id:null})
  assert.equal(cameraEvent({time:39,battle,result:'loss'}),undefined)
  assert.equal(cameraEvent({time:39}),undefined)
})

import {sinkingDepth} from './playback.js'
test('the orbit pivot descends continuously across seconds and stops at the depth limit',()=>{
  let last=0
  for(let i=0;i<=60*52;i++){
    const seconds=Math.floor(i/60)
    const y=sinkingDepth(seconds,(i%60)/60)
    assert.ok(y>=last&&y-last<.07)
    if(i%60===0)assert.equal(y,Math.min(110,.34*seconds**1.5))
    last=y
  }
  assert.equal(last,110)
  assert.equal(sinkingDepth(0,-1),0)
  assert.equal(sinkingDepth(1,4),sinkingDepth(2))
})

test('event stop and restore use the current public pose until a new sample arrives',()=>{
  const boat={x:0,y:1,depth:0,heading:90,speed:9}
  const member={...boat,id:'G2',job:'Under way'}
  const s={...boat,contacts:[{...boat,id:'civil'}],battle:{convoy:{members:[member]}}}
  const poses=poseBuffer()
  recordStern(member)
  const move=x=>{
    s.x=x
    s.contacts[0].x=2*x
    member.x=3*x
    recordStern(member)
  }
  poses.sample(s)
  move(4)
  // Manual pause and photo leave both the endpoints and fraction intact.
  const frozen=poses.read(s,.25)
  assert.equal(frozen.pose.x,1)
  assert.equal(frozen.poseFraction,.25)
  assert.deepEqual(poses.read(s,.25),frozen)
  assert.equal(sternAt(frozen.pose.battle.convoy.members[0],.25,frozen.poseFraction).x,0)
  poses.align()
  for(const buffer of [poses,poseBuffer()]){
    for(const f of [0,.01,.5,.999]){
      const {pose,poseFraction}=buffer.read(s,f)
      assert.equal(poseFraction,1)
      assert.equal(sternAt(pose.battle.convoy.members[0],0,poseFraction).x,12)
      assert.deepEqual([pose.x,pose.contacts[0].x,pose.battle.convoy.members[0].x],[4,8,12])
    }
  }
  poses.sample(s)
  move(8)
  assert.equal(poses.read(s,0).pose.x,4)
  const {pose,poseFraction}=poses.read(s,.5)
  assert.equal(poseFraction,.5)
  assert.equal(sternAt(pose.battle.convoy.members[0],1,poseFraction).x,6)
  assert.deepEqual([pose.x,pose.contacts[0].x,pose.battle.convoy.members[0].x],[6,12,18])
})
