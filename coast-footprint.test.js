import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,moveProjection,projectedBoat} from './sim.js'
import {regionalBed} from './regional-bed.js'
import {halfLength,halfBeam,sampleHull} from './footprint.js'
import {keel} from './seabed.js'
import {currentAt} from './current.js'

// A sloping shore in Mindanao. At 16° one bow corner has less than
// a millimetre to spare. At 196° the same footprint faces open water.
function atShore(heading){
  const s=startEncounter(1987,false,0,true,'ocean172-1','manual')
  Object.assign(s,{x:425,y:12343.587890625,heading,targetHeading:196,
    depth:0,targetDepth:0,speed:0,targetSpeed:0})
  s.battle.coastStop=true
  assert.ok(sampleHull(regionalBed(s),s.x,s.y,heading).floor>=keel)
  return s
}

function tick(s){
  const preview=projectedBoat(s)
  moveProjection(preview)
  step(s)
  for(const key of ['x','y','heading','speed','depth'])assert.equal(s[key],preview[key])
  assert.equal(s.battle.coastStop,preview.battle.coastStop)
  assert.ok(sampleHull(regionalBed(s),s.x,s.y,s.heading).floor>=keel)
}

test('A corner pivot clears the shore when both centreline pivots fail',()=>{
  const s=atShore(16),bed=regionalBed(s)
  s.targetHeading=195 // avoid the 180° tie which turns to port
  const a=16*Math.PI/180,b=18*Math.PI/180
  for(const arm of [0,halfLength,-halfLength]){
    const x=s.x+arm*(Math.sin(a)-Math.sin(b))
    const y=s.y+arm*(Math.cos(a)-Math.cos(b))
    assert.ok(sampleHull(bed,x,y,18).floor<keel)
  }
  const maxStep=2*Math.hypot(halfLength,halfBeam)*Math.sin(Math.PI/180)
  for(let i=0;i<90;i++){
    const {x,y}=s
    tick(s)
    const shift=Math.hypot(s.x-x,s.y-y)
    assert.ok(shift<=maxStep+1e-9)
    if(i===0)assert.ok(Math.abs(shift-maxStep)<1e-9)
    assert.equal(s.heading,Math.min(18+2*i,195))
    assert.equal(s.speed,0)
  }
})

test('A braced restart rejects the blocked current and releases once clear',()=>{
  const s=atShore(196),flow=currentAt(s.battle.current,0)
  s.targetSpeed=12
  tick(s)
  assert.equal(s.speed,.5)
  assert.equal(s.battle.coastStop,true)
  assert.ok(sampleHull(regionalBed(s),s.x+flow.x,s.y+flow.y,s.heading).floor<keel)
  for(let i=1;i<24;i++)tick(s)
  assert.equal(s.speed,12)
  assert.equal(s.battle.coastStop,false)
})
