import {test} from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {regionalBed,navigable} from './regional-bed.js'
import {step,order,moveProjection,projectedBoat} from './sim.js'
import {respond} from './combat-watch.js'
import {waterColumn} from './pressure.js'
import {keel} from './seabed.js'
import {encodeBattle,decodeBattle,record} from './single-check.js'
import {centers} from './centers.js'

const start=mode=>startEncounter(1987,false,0,true,mode,'manual')
const advance=s=>{step(s);if(!s.result)respond(s)}
const opening=mode=>[[0,mode,0,'manual']]

for(const [r,inland] of [[49,37],[32,25],[-9,-25],[-11,21]].entries()){
  const mode='ocean164-'+r
  test(mode+' · projected depth and clearance track live hull pressure',()=>{
    const s=start(mode),bed=regionalBed(s)
    assert.equal(s.battle.relief164,r)
    assert.deepEqual(s.hazards,[])
    // Dive beyond the shallow shelf or into the pressure band in open water.
    order(s,'depth',195)
    let scrape=false
    for(let i=0;i<170;i++){
      const boat=projectedBoat(s)
      const before=waterColumn(s)
      assert.equal(regionalBed(boat),bed)
      moveProjection(boat)
      assert.deepEqual(waterColumn(s),before)
      advance(s)
      const col=waterColumn(s)
      assert.deepEqual(waterColumn(boat),col)
      assert.equal(s.depth,boat.depth)
      assert.ok(col.clearance>=-1e-9)
      scrape||=s.battle.pressure.grounded
      if(scrape)break
    }
    if(r===0||r===2)assert.ok(scrape)
    else assert.ok(s.battle.pressure.load>0&&!scrape)
  })

  test(mode+' · both movement paths stop before dry shore',()=>{
    const s=start(mode),bed=regionalBed(s)
    const [e,n]=centers[r][0]
    const dx=(inland[0]-e)*1000,dy=(inland[1]-n)*1000
    const heading=(360+Math.atan2(dx,dy)*180/Math.PI)%360
    assert.ok(bed.elevation(dx,dy)>0)
    let lo=0,hi=1
    for(let i=0;i<40;i++){
      const t=(lo+hi)/2
      if(navigable(bed,dx*t,dy*t,heading,keel))lo=t
      else hi=t
    }
    const x=dx*lo,y=dy*lo
    Object.assign(s,{x,y,heading,targetHeading:heading,depth:0,targetDepth:0,speed:12,targetSpeed:12})
    const boat=projectedBoat(s)
    moveProjection(boat)
    advance(s)
    for(const v of [boat,s]){
      assert.equal(v.battle.coastStop,true)
      assert.deepEqual([v.x,v.y,v.speed,v.targetSpeed],[x,y,0,0])
      assert.ok(navigable(bed,v.x,v.y,v.heading,keel))
    }
  })

  test(mode+' · journal preserves region and pending and completed survey',()=>{
    const s=start(mode),inputs=opening(mode)
    assert.ok(order(s,'survey','Visual'))
    record(inputs,s,'survey','Visual')
    for(const time of [6,14]){
      while(s.time<time&&!s.result)advance(s)
      assert.equal(s.time,time)
      assert.equal(Object.keys(s.battle.seen164).length,time<12?0:1)
      const raw=encodeBattle(s,inputs)
      assert.equal(JSON.parse(raw)[0],23+r)
      const restored=decodeBattle(raw)
      assert.ok(restored)
      assert.deepEqual(restored.state,s)
      assert.equal(regionalBed(restored.state),regionalBed(s))
    }
  })
}

test('v22 keeps the former procedural ocean and rejects survey orders',()=>{
  const s=start('ocean160')
  assert.equal(regionalBed(s),null)
  assert.ok(!order(s,'survey','Visual'))
  for(let i=0;i<14;i++)advance(s)
  const raw=encodeBattle(s,opening('ocean160'))
  assert.equal(JSON.parse(raw)[0],22)
  assert.deepEqual(decodeBattle(raw).state,s)
})
