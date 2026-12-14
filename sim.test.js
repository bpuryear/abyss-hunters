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

test('one helm bearing per leg brings all six survivors home',()=>{
  for (const speed of [18,22,24,26,28]) {
    const s=create()
    const aim=()=>order(s,'heading',Math.atan2(s.goal.x-s.x,s.goal.y-s.y)*180/Math.PI)
    const distance=()=>Math.hypot(s.goal.x-s.x,s.goal.y-s.y)
    const until=fn=>{while(!s.result && !fn()) step(s)}
    until(()=>s.phase==='recover')
    aim()
    order(s,'speed',speed)
    until(()=>distance()<=1100)
    order(s,'speed',6)
    until(()=>s.phase==='escape')
    order(s,'divert')
    aim()
    order(s,'speed',4)
    order(s,'depth',20)
    until(()=>Math.abs(s.heading-s.targetHeading)<.1)
    order(s,'speed',speed)
    until(()=>distance()<=500)
    order(s,'speed',0)
    until(()=>s.speed===0 && s.rescue.ready)
    assert.equal(s.world.vessels[2].speed,0)
    assert.equal(s.rescue.seconds,0)
    order(s,'depth',0)
    until(()=>s.rescued)
    order(s,'depth',20)
    aim()
    order(s,'speed',speed)
    until(()=>s.result)
    assert.equal(s.rescued,6)
    assert.equal(s.result,'win',speed)
    assert.equal(s.hull,100)
  }
})

test('legacy escape save supports pausing rescue and restoring progress after JSON load',()=>{
  let s=create()
  order(s,'divert')
  assert.equal(s.rescue,null)
  while (s.phase!=='escape' && !s.result) pilot(s)
  delete s.rescue
  delete s.rescued
  step(s)
  const prior={...s.goal}
  order(s,'divert')
  Object.assign(s,{x:s.goal.x+300,y:s.goal.y,speed:0,targetSpeed:0,depth:0,targetDepth:0})
  step(s)
  assert.equal(s.rescue.seconds,0)
  while (!s.rescue.ready && !s.result) step(s)
  tick(s,39)
  order(s,'divert')
  assert.deepEqual(s.goal,prior)
  tick(s,10)
  s=JSON.parse(JSON.stringify(s))
  order(s,'divert')
  assert.equal(s.progress,40/90)
  tick(s,49)
  assert.equal(s.rescued,0)
  step(s)
  order(s,'divert')
  assert.equal(s.rescued,6)
  assert.deepEqual(s.goal,prior)
})

test('a surfaced rescue transfer stops inside Wren’s clearance circle',()=>{
  const s=create()
  while(s.phase!=='escape'&&!s.result)pilot(s)
  order(s,'divert')
  order(s,'speed',0)
  while(!s.rescue.ready&&!s.result)step(s)
  const tug=s.world.vessels[2]
  Object.assign(s,{x:tug.x+149,y:tug.y,speed:0,depth:0,targetDepth:0})
  step(s)
  assert.match(s.damage,/collision/)
  assert.equal(s.rescue.seconds,0)
  s.x=tug.x+150
  step(s)
  assert.equal(s.rescue.seconds,1)
})
