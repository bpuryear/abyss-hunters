import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {depthAhead} from './depth-ahead.js'

function compareTrack(s,seconds){
  const before=structuredClone(s)
  const points=depthAhead(s)
  assert.deepEqual(s,before)
  assert.equal(points[0].trackMetres,0)
  let distance=0
  for(let t=1;t<=seconds;t++){
    const {x,y}=s
    step(s)
    assert.ok(!s.result)
    respond(s)
    distance+=Math.hypot(s.x-x,s.y-y)
    assert.equal(points[t].t,t)
    assert.ok(Math.abs(points[t].trackMetres-distance)<1e-8,'horizontal distance at +'+t+' s')
  }
  return points
}

test('Norwegian Sea · a diving turn measures the curved horizontal track',()=>{
  const s=startEncounter(1987,false,0,true,'ocean207-2','manual')
  const {x,y,depth}=s
  order(s,'heading',210)
  order(s,'depth',60)
  const points=compareTrack(s,125)
  assert.ok(points[90].trackMetres<points[125].trackMetres)
  assert.equal(s.heading,210)
  assert.ok(s.depth>depth)
  const chord=Math.hypot(s.x-x,s.y-y)
  assert.ok(points[125].trackMetres>chord+100)
})

test('North Atlantic · distance slows with the boat and continues during drift',()=>{
  const s=startEncounter(7,false,0,true,'ocean207-0','manual')
  order(s,'speed',0)
  const points=compareTrack(s,18)
  assert.equal(s.speed,0)
  assert.ok(points[9].trackMetres>points[18].trackMetres-points[9].trackMetres)
  // Refresh the forecast away from the origin. Only the current moves the boat.
  const drift=compareTrack(s,60)
  assert.equal(s.speed,0)
  assert.ok(drift[60].trackMetres>0)
  assert.ok(Math.abs(points[78].trackMetres-points[18].trackMetres-drift[60].trackMetres)<1e-8)
})
