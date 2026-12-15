import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,moveProjection,projectedBoat} from './sim.js'
import {regionalBed,navigable} from './regional-bed.js'
import {keel} from './seabed.js'
import {encodeBattle,decodeBattle} from './single-check.js'
import {comparePassages,passageMarkup} from './passage-review.js'
import {updateCrossing} from './crossing.js'

const start=i=>startEncounter(1987,false,0,true,'ocean165-'+i,'manual')
for(const heading of [180,184])test('Shore stop allows a turn to '+heading+' and departure',()=>{
  const s=start(1),bed=regionalBed(s)
  Object.assign(s,{x:425,y:12332,heading:2,targetHeading:2,depth:0,targetDepth:0,speed:12,targetSpeed:12})
  const tick=()=>{
    const p=projectedBoat(s)
    moveProjection(p)
    step(s)
    for(const key of ['heading','x','y','speed'])assert.equal(s[key],p[key])
    assert.ok(navigable(bed,s.x,s.y,s.heading,keel))
  }
  for(let i=0;i<10&&!s.battle.coastStop;i++)tick()
  assert.ok(s.battle.coastStop)
  s.targetHeading=heading
  for(let i=0;i<90;i++){
    const {x,y}=s
    tick()
    assert.ok(Math.hypot(s.x-x,s.y-y)<1.23)
  }
  assert.equal(s.heading,heading)
  assert.equal(s.speed,0)
  s.targetSpeed=12
  for(let i=0;i<30;i++)tick()
  assert.equal(s.speed,12)
  assert.ok(s.y<12280&&!s.battle.coastStop)
})

test('New regional journals preserve coast rules and region',()=>{
  for(let i=0;i<4;i++){
    const s=start(i)
    const raw=encodeBattle(s,[[0,'ocean165-'+i,0,'manual']])
    assert.equal(JSON.parse(raw)[0],27+i)
    assert.deepEqual(decodeBattle(raw).state,s)
  }
})

test('Passage comparison only identifies a reported visitor',()=>{
  const s=start(2)
  s.contacts[0].hit=s.time
  updateCrossing(s)
  const markup=()=>passageMarkup(s,comparePassages(s))
  assert.doesNotMatch(markup(),/Tern|18:55–21:22/)
  s.battle.seen164.C06=true
  assert.match(markup(),/Tern/)
  delete s.battle.seen164.C06
  assert.doesNotMatch(markup(),/Tern/)
})

test('A shoreward current cannot cancel each first half-knot of restart',()=>{
  const s=start(1),heading=23.57892888598144
  Object.assign(s,{x:4823.893579494585,y:11052.533879625676,heading,targetHeading:heading,
    depth:0,targetDepth:0,speed:12,targetSpeed:12})
  for(let i=0;i<10&&!s.battle.coastStop;i++)moveProjection(s)
  assert.ok(s.battle.coastStop)
  s.targetHeading=heading+182
  for(let i=0;i<90;i++)moveProjection(s)
  s.targetSpeed=12
  for(let i=0;i<24;i++)moveProjection(s)
  assert.equal(s.speed,12)
  assert.equal(s.battle.coastStop,false)
})
