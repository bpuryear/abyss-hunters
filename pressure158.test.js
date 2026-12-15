import assert from 'node:assert/strict'
import test from 'node:test'
import {newPressure,stepPressure,waterColumn} from './pressure.js'
import {floorAt,keel} from './seabed.js'

function boat(depth){
  for(let x=-50000;x<=50000;x+=500){
    if(floorAt(x,0)>220+keel)return {x,y:0,hazards:[],depth,targetDepth:depth,
      hull:100,speed:0,battle:{pressure:newPressure()}}
  }
  assert.fail('No deep water found')
}

test('brief excursions build recoverable stress and reduce the margin on the next dive',()=>{
  const s=boat(220)
  assert.equal(waterColumn(s).limit,165)
  for(let t=0;t<30;t++)assert.match(stepPressure(s),/rising/)
  assert.equal(s.hull,100)
  const stressed=waterColumn(s).load
  assert.ok(stressed>.6&&stressed<.7)
  s.depth=165
  assert.equal(stepPressure(s),'')
  assert.ok(waterColumn(s).load<stressed)
  const rested=structuredClone(s)
  for(let t=0;t<50;t++)stepPressure(rested)
  assert.equal(waterColumn(rested).load,0)
  s.depth=rested.depth=220
  for(let t=0;t<25;t++){
    stepPressure(s)
    stepPressure(rested)
  }
  assert.equal(waterColumn(s).load,1)
  assert.ok(s.hull<100)
  assert.equal(rested.hull,100)
  assert.ok(waterColumn(s).limit<waterColumn(rested).limit)
})

test('stress responds to excess depth and hull condition, with reproducible damage and a zero hull floor',()=>{
  const a=boat(160), b=boat(160), c=boat(180)
  b.hull=c.hull=50
  for(const s of [a,b,c])for(let t=0;t<60;t++)stepPressure(s)
  assert.equal(waterColumn(a).load,0)
  assert.ok(waterColumn(b).load>0&&waterColumn(b).load<waterColumn(c).load)
  const copy=JSON.parse(JSON.stringify(c))
  for(let t=0;t<300;t++)assert.equal(stepPressure(c),stepPressure(copy))
  assert.deepEqual(c,copy)
  assert.equal(c.hull,0)
})

test('the keel rests on the floor without penetration, scraping at speed costs more and clearing stops the damage',()=>{
  const a=boat(100)
  a.hazards=[{x:a.x,y:a.y,radius:500,limit:60}]
  const bottom=waterColumn(a).floor-keel
  assert.ok(bottom<100&&bottom>0)
  a.depth=bottom+1
  const b=structuredClone(a)
  b.speed=20
  for(const s of [a,b]){
    assert.match(stepPressure(s),/Keel/)
    assert.equal(s.depth,bottom)
    assert.equal(waterColumn(s).clearance,0)
    assert.equal(s.targetDepth,100)
    assert.ok(s.battle.pressure.grounded)
    const hull=s.hull
    assert.ok(hull<100)
    assert.equal(stepPressure(s),'')
    s.depth-=1
    assert.equal(stepPressure(s),'')
    assert.equal(s.hull,hull)
    assert.ok(!s.battle.pressure.grounded)
  }
  assert.ok(b.hull<a.hull)
})

test('legacy saves remain unchanged',()=>{
  const s=boat(220)
  delete s.battle.pressure
  const previous=structuredClone(s)
  assert.equal(stepPressure(s),'')
  assert.deepEqual(s,previous)
})

test('pressure damage begins on the exact accumulated threshold',()=>{
  const s=boat(195)
  for(let t=0;t<89;t++)stepPressure(s)
  assert.equal(s.hull,100)
  assert.match(stepPressure(s),/Pressure damage/)
  assert.equal(s.hull,99.7)
})
