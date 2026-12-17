import test from 'node:test'
import assert from 'node:assert/strict'
import {weaponTrack,launchTrack,impactTrack,impactSeconds} from './weapon-track.js'
import {watchView} from './watch-view.js'
import {eventReadout} from './watch-line.js'

for(const kind of ['single','heavy','vls'])test(kind+' shares a continuous presentation clock, drops private positions and clears after impact',()=>{
  const v={id:'C05',name:'Kelda',x:-1100,y:-3500,depth:0,kind:'ship'}
  const vertical=kind==='vls'
  const s={time:10,x:10,y:-5,heading:12,depth:38,contacts:[v],battle:{
    career:{war:true},survey164:true,seen164:{C05:true},committed:v.id,committedKind:kind,pending:vertical?34:46
  }}
  const b=s.battle
  launchTrack(s,v)
  assert.equal(eventReadout(s).title,vertical?'VLS in flight':'Torpedo in water')
  const launch=weaponTrack(s)
  assert.deepEqual(launch.sample(0),launch.from)
  if(vertical)assert.ok(Math.abs(launch.sample(launch.breach).depth)<1e-9)
  const before=structuredClone(s)
  const frame=weaponTrack(watchView(s),.65)
  assert.deepEqual(frame.sample(.65),{x:frame.x,y:frame.y,depth:frame.depth})
  assert.deepEqual(s,before)
  s.time+=5
  const mid=weaponTrack(s,.42)
  assert.ok(mid.progress>0&&mid.progress<1)
  assert.ok(vertical?mid.depth<0:mid.depth>0)
  delete b.seen164.C05
  for(const state of [s,watchView(s)]){
    const hidden=weaponTrack(state)
    assert.equal(hidden.visible,false)
    for(const key of ['x','y','depth','to','sample'])assert.ok(!(key in hidden))
  }
  b.seen164.C05=true
  v.x+=100
  s.time=b.pending
  assert.equal(weaponTrack(s).impact,false)
  impactTrack(s,v)
  const impact=weaponTrack(s)
  assert.equal(impact.impact,true)
  assert.equal(impact.x,v.x)
  assert.equal(impact.y,v.y)
  s.time+=impactSeconds
  assert.equal(weaponTrack(s),null)
})
