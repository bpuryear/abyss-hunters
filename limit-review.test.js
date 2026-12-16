import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {forecast,order} from './sim.js'
import {inside} from './battle.js'
import {arrivalStatus} from './arrival-status.js'
import {damageSheet} from './damage-sheet.js'
import {speedLimit} from './speed-limit.js'

const patrol=region=>startEncounter(1987,false,0,true,'ocean207-'+region,'manual')

for(const [region,speed,expected] of [[0,0,'Grounding risk'],[1,2,'Hull stress']]){
  test('inside an exit, the first forecast tick cannot mask '+expected.toLowerCase(),()=>{
    const s=patrol(region)
    Object.assign(s,{x:s.goal.x,y:s.goal.y,speed,targetSpeed:speed})
    order(s,'depth',220)
    assert.ok(inside(s))
    const p=forecast(s,false,undefined,undefined,undefined,undefined,180)
    assert.equal(p.arrival,1)
    assert.ok(p.warning.t>1)
    assert.equal(arrivalStatus(s,p,true,false),expected)
    assert.equal(arrivalStatus(s,p,true,true),expected)
    // For a boat still outside, the next entry remains a useful cutoff.
    assert.equal(arrivalStatus(s,p,false,false),speed?'ETA 00:01':'Drift ETA 00:01')
  })
}

for(const [cause,max,water] of [['Hull',14,168],['Cooling',8,240]]){
  test(cause+' still restricts speed when the water cap matches it',()=>{
    const s=patrol(2)
    if(cause==='Hull')s.hull=49
    else s.battle.drive.cooldown=20
    Object.assign(s.battle.own,{water,rooms:[water/2,water/2,0]})
    assert.deepEqual(speedLimit(s),{cause,max})
    const sheet=damageSheet(s)
    assert.ok(sheet.includes(cause+' max '+max+' kn · Water cap '+max+' kn'))
    assert.doesNotMatch(sheet,/limit eases as water drains/)
    if(cause==='Hull')s.hull=100
    else s.battle.drive.cooldown=0
    assert.ok(damageSheet(s).includes('Water limits speed to '+max+' kn'))
  })
}
