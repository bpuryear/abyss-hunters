import test from 'node:test'
import assert from 'node:assert/strict'
import {newPressure,stepPressure,waterColumn} from './pressure.js'
import {integrity,tickIntegrity,validIntegrity} from './integrity.js'

function boat(heading=90){
  return {x:425,y:0,heading,hazards:[{x:0,y:0,radius:400,limit:50}],
    speed:12,depth:51,hull:100,battle:{pressure:newPressure(),strain:{wear:[0,0,0]},
      own:{...integrity(),rooms:[0,0,0]}}}
}

test('ground contact loads only the shallowest section, using centre on level ground',()=>{
  for(const [x,heading,bay,key] of [[425,90,0,'drive'],[425,270,2,'trim'],[0,90,1,'helm']]){
    const s=boat(heading),b=s.battle
    s.x=x
    assert.equal(waterColumn(s).bay,bay)
    for(let i=1;i<=10;i++){
      s.depth=51
      assert.match(stepPressure(s),/Keel/)
      assert.equal(s.hull,100-i)
      assert.equal(b.own[key],i===10?1:0)
      assert.deepEqual(b.strain.wear,[0,1,2].map(j=>j===bay?i%10:0))
    }
    assert.equal(b.own.latest,key)
    tickIntegrity(b.own,false)
    assert.equal(b.own.rooms[bay],1)
    assert.equal(b.own.water,1)
    assert.ok(validIntegrity(b.own))
    for(let i=0;i<60;i++)tickIntegrity(b.own,true,bay)
    assert.equal(b.own.water,0)
    assert.equal(b.own[key],0)
    assert.ok(validIntegrity(b.own))
  }
})

test('pressure damage loads Helm and persistent wear survives a shallow forecast copy',()=>{
  const s=boat(),b=s.battle
  s.x=0
  s.hazards=[]
  s.depth=190
  assert.ok(waterColumn(s).clearance>0)
  stepPressure(s)
  assert.deepEqual(b.strain.wear,[0,0,0])
  b.pressure.load=1
  b.strain.wear[1]=9.9
  const original=structuredClone(s)
  const forecast={...s,battle:{...b,pressure:{...b.pressure},own:{...b.own}}}
  assert.match(stepPressure(forecast),/Pressure damage/)
  assert.deepEqual(s,original)
  assert.equal(forecast.battle.own.latest,'helm')
  assert.ok(Math.abs(forecast.battle.strain.wear[1]-.15)<1e-10)
  stepPressure(s)
  assert.deepEqual(s,forecast)
})

test('saturated section never diverts marks or bypasses flooding, v20 hull cost is unchanged',()=>{
  const s=boat(),b=s.battle
  Object.assign(b.own,{water:150,rooms:[0,150,0],helm:2,latest:'helm'})
  const legacy=structuredClone(s)
  delete legacy.battle.strain
  for(let i=1;i<=30;i++){
    s.depth=legacy.depth=51
    assert.equal(stepPressure(s),stepPressure(legacy))
    assert.equal(s.hull,legacy.hull)
    assert.equal(b.own.drive,Math.min(2,Math.floor(i/10)))
    assert.equal(b.own.trim,0)
    assert.equal(b.own.water,150)
    assert.ok(validIntegrity(b.own))
  }
  assert.equal(legacy.battle.own.drive,0)
  assert.equal(legacy.battle.strain,undefined)
})

test('a final scrape charges at most the remaining hull',()=>{
  const s=boat()
  s.hull=.5
  stepPressure(s)
  assert.equal(s.hull,0)
  assert.deepEqual(s.battle.strain.wear,[.5,0,0])
})

test('simultaneous pressure and contact split the hull cost between sections',()=>{
  const s=boat(),b=s.battle
  s.hazards[0].limit=175
  s.depth=176
  b.pressure.load=1
  b.strain.wear=[9,9.9,0]
  assert.equal(waterColumn(s).bay,0)
  stepPressure(s)
  assert.equal(s.hull,98.9)
  assert.deepEqual(b.strain.wear,[0,0,0])
  assert.equal(b.own.drive,1)
  assert.equal(b.own.helm,1)
  assert.equal(b.own.latest,'helm')
})
