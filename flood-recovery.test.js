import {damageSheet} from './damage-sheet.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {regions} from './regions.js'
import {forecast,order,step} from './sim.js'
import {speedLimit} from './speed-limit.js'

const orders=s=>[s.targetHeading,s.targetDepth,s.targetSpeed]
const sample=s=>({
  x:s.x,y:s.y,speed:s.speed,orders:orders(s),limit:speedLimit(s),
  water:s.battle.own.water,drive:s.battle.own.drive,trim:s.battle.own.trim,repairing:s.repairing
})

for(const [region,bay] of [[0,'trim'],[2,'drive']]){
  test(regions[region].name+' · sealing a '+bay+' leak leaves a temporary water limit',()=>{
    const s=startEncounter(1987,false,0,true,'ocean199-'+region,'manual')
    assert.equal(s.battle.relief164,region)
    assert.ok(s.battle.strain)
    const {own}=s.battle
    s.hull=75
    Object.assign(own,{[bay]:1,water:500,rooms:[200,150,150]})
    const {targetHeading,targetDepth}=s
    const untouched=structuredClone(s)
    const sheet=damageSheet(s)
    const outcome=key=>sheet.split('data-detail="'+key+'"')[1].split('</div>')[0]
    assert.match(outcome('pump'),/leaking · Pump max 4 kn/)
    assert.match(outcome(bay==='drive'?0:2),/sealed · Water max 7 kn/)
    assert.deepEqual(s,untouched)
    order(s,'repair')
    for(let i=0;i<59;i++)step(s)
    assert.deepEqual([s.repairing,own.work,own.water],[1,59,441])
    assert.deepEqual(speedLimit(s),bay==='drive'?{cause:'Drive',max:5}:{cause:'Water',max:6})

    // Compare the proposed restart with a separate manual order after closure.
    // 23 kn reaches the water cap without triggering a heat trip before dry.
    const before=structuredClone(s),projected=[]
    forecast(s,false,undefined,23,undefined,(t,boat)=>{projected[t]=sample(boat)},66)
    assert.deepEqual(s,before)
    step(s)
    assert.deepEqual([s.repairing,own[bay],own.water],[0,0,260])
    assert.deepEqual(speedLimit(s),{cause:'Water',max:7})
    assert.deepEqual(orders(s),[targetHeading,targetDepth,0])
    order(s,'speed',23)
    assert.deepEqual(sample(s),projected[1])
    for(let t=1;t<=65;t++){
      step(s)
      const water=260-4*t,max=Math.max(6,28-Math.floor(water/12))
      assert.equal(own.water,water)
      assert.deepEqual(speedLimit(s),{cause:max<28?'Water':'',max})
      assert.deepEqual(orders(s),[targetHeading,targetDepth,23])
      assert.deepEqual(sample(s),projected[t+1],'draining second '+t)
      // Helm uses the previous tick's water before this second's drainage.
      if(t===45)assert.equal(s.speed,21)
    }
    assert.deepEqual(own.rooms,[0,0,0])
    assert.equal(s.speed,23)
    assert.equal(s.battle.drive.trips,0)
  })
}

test('stopping the pump exposes the water restriction without changing the speed order',()=>{
  const s=startEncounter(1987,false,0,true,'ocean199-2','manual')
  Object.assign(s.battle.own,{trim:1,water:180,rooms:[0,0,180]})
  order(s,'speed',23)
  order(s,'pump')
  assert.deepEqual(speedLimit(s),{cause:'Pump',max:4})
  assert.match(damageSheet(s),/Pump max 4 kn · Water cap 13 kn/)
  assert.match(damageSheet(s,false,'support'),/Stop pumps · Water max 13 kn/)
  order(s,'pump')
  assert.deepEqual(speedLimit(s),{cause:'Water',max:13})
  assert.equal(s.battle.report,'Pumps stopped. Water max 13 kn.')
  assert.equal(s.targetSpeed,23)
})
