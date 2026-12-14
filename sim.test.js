import test from 'node:test'
import assert from 'node:assert/strict'
import {create,order,step} from './sim.js'

function tick(s,count) {
  for (let i=0;i<count;i++) step(s)
}
// Only public chart information is available to this pilot.
function pilot(s,speed=18) {
  const dx=s.goal.x-s.x,dy=s.goal.y-s.y
  order(s,'heading',Math.atan2(dx,dy)*180/Math.PI)
  if (s.phase==='escape') order(s,'depth',20)
  const near=Math.hypot(dx,dy)<s.goal.radius+200
  order(s,'speed',near && s.phase==='recover' ? 4 : speed)
  step(s)
}

test('a chart-only pilot returns with the log over multiple seeds',()=>{
  for (let seed=1980;seed<=1991;seed++) {
    const s=create(seed)
    while (!s.result && s.time<2700) pilot(s)
    assert.equal(s.result,'win',seed)
    assert.ok(s.time>1200 && s.time<2400)
    assert.equal(s.world.ai.state,'withdraw')
  }
})
test('drifting past the search circle without new orders loses to rival',()=>{
  const s=create()
  tick(s,2700)
  assert.equal(s.phase,'recover')
  assert.match(s.reason,/Kestrel/)
  assert.equal(s.result,'loss')
  const copy=structuredClone(s)
  order(s,'depth',0)
  step(s)
  assert.deepEqual(s,copy)
})
test('regaining the recorder does not exempt Sable from deadline',()=>{
  const s=create()
  while (s.phase!=='escape' && !s.result) pilot(s)
  order(s,'speed',0)
  tick(s,2700)
  assert.match(s.reason,/window/)
})
test('grounding affects propulsion and repair locks helm speed temporarily',()=>{
  const s=create()
  order(s,'depth',90)
  while (s.hull>=58 && !s.result) step(s)
  assert.match(s.damage,/grounding/)
  order(s,'depth',38)
  tick(s,31)
  assert.equal(s.speed,14)
  const before=s.hull
  order(s,'repair')
  order(s,'speed',25)
  tick(s,59)
  assert.equal(s.speed,0)
  assert.equal(s.repairs,1)
  tick(s,1)
  assert.equal(s.hull,before+25)
  order(s,'speed',25)
  tick(s,51)
  assert.equal(s.speed,25)
})
test('storm losses are explained',()=>{
  const s=create()
  order(s,'speed',0)
  order(s,'depth',0)
  tick(s,1800)
  assert.match(s.reason,/Storm damage/)
})
test('JSON snapshot reproduces future observations, AI decisions and outcome',()=>{
  const s=create()
  tick(s,520)
  const loaded=JSON.parse(JSON.stringify(s))
  while (!s.result) { pilot(s); pilot(loaded) }
  assert.deepEqual(s,loaded)
})
test('rival survey independent of player orders and true position',()=>{
  const a=create(), b=create()
  order(a,'heading',180)
  tick(a,1150)
  tick(b,1150)
  assert.notDeepEqual(a.contacts,b.contacts)
  assert.deepEqual(a.world.ai,b.world.ai)
  assert.equal(a.pressure,b.pressure)
})
test('recorder requires location, compatible speed and depth, and 90 seconds',()=>{
  const s=create()
  while (s.phase==='survey' && !s.result) step(s)
  // Isolate the work gate from route choice.
  Object.assign(s,{x:s.goal.x,y:s.goal.y,speed:7,targetSpeed:7})
  tick(s,15)
  assert.equal(s.progress,0)
  Object.assign(s,{speed:0,targetSpeed:0,depth:61,targetDepth:61})
  tick(s,15)
  assert.equal(s.progress,0)
  order(s,'depth',60)
  tick(s,89)
  assert.equal(s.phase,'recover')
  step(s)
  assert.equal(s.phase,'escape')
})
test('chart omits distant contacts and initially hides rival identity',()=>{
  const s=create()
  const track=()=>s.contacts.find(v=>v.id==='C04')
  assert.equal(track(),undefined)
  while (!track() && !s.result) pilot(s)
  assert.equal(track().name,'Unconfirmed')
  assert.notEqual(track().x,s.world.vessels[3].x)
  while (track()?.name==='Unconfirmed' && !s.result) pilot(s)
  assert.match(track().name,/Kestrel/)
})
test('ignoring Black Ridge warning on the direct return can sink the boat',()=>{
  const s=create()
  while (s.phase!=='escape' && !s.result) pilot(s)
  order(s,'heading',Math.atan2(s.goal.x-s.x,s.goal.y-s.y)*180/Math.PI)
  order(s,'speed',18)
  tick(s,1800)
  assert.match(s.reason,/Black Ridge/)
})
