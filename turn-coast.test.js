import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {forecast,order,step} from './sim.js'
import {regionalBed} from './regional-bed.js'
import {hullBed} from './footprint.js'
import {keel} from './seabed.js'

// Northbound approaches with about 20 m of room before the bow reaches shore.
const approaches=[[12000,-7097],[6500,10077],[2000,-19628],[-11000,-10492]]
const pose=s=>[s.x,s.y,s.heading,s.turnRate,s.speed,s.targetHeading,s.targetSpeed,!!s.battle.coastStop]

function followForecast(s,seconds,done){
  const before=structuredClone(s),predicted=[]
  forecast(s,false,undefined,undefined,undefined,(t,boat)=>{predicted[t]=pose(boat)},seconds)
  assert.deepEqual(s,before)
  const bed=regionalBed(s)
  for(let t=1;t<=seconds;t++){
    const {x,y,heading,turnRate}=s
    step(s)
    assert.ok(!s.result)
    assert.deepEqual(pose(s),predicted[t],'forecast at second '+s.time)
    assert.ok(hullBed(s,bed).floor>=keel)
    if(done?.(s))return {x,y,heading,turnRate}
  }
}

for(const version of [199,204,207])for(const [region,[x,y]] of approaches.entries()){
  const mode='ocean'+version+'-'+region
  test(mode+' · a blocked turn loses its rate and the forecast follows a manual escape',()=>{
    const s=startEncounter(1987,false,0,true,mode,'manual')
    Object.assign(s,{x,y,heading:0,targetHeading:0,depth:0,targetDepth:0,speed:12,targetSpeed:12})
    order(s,'heading',60)
    const prior=followForecast(s,10,boat=>boat.battle.coastStop)
    assert.ok(prior?.turnRate>0,'shore must interrupt an active starboard turn')
    assert.deepEqual([s.x,s.y,s.heading],[prior.x,prior.y,prior.heading])
    assert.deepEqual([s.turnRate,s.speed,s.targetSpeed],[0,0,0])

    order(s,'heading',190)
    followForecast(s,300,boat=>boat.heading===190&&boat.turnRate===0)
    assert.deepEqual([s.heading,s.turnRate,s.speed,s.battle.coastStop],[190,0,0,true])
    const stoppedY=s.y
    order(s,'speed',12)
    followForecast(s,30)
    assert.deepEqual([s.heading,s.speed,s.battle.coastStop],[190,12,false])
    assert.ok(s.y<stoppedY-50)
  })
}
