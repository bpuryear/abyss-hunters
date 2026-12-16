import test from 'node:test'
import assert from 'node:assert/strict'
import {measureTool,travelTime} from './chart-measure.js'
import {startEncounter} from './planner.js'
import {helmMotion} from './helm.js'
import {step,order,forecast} from './sim.js'
import {respond} from './combat-watch.js'
import {decodeBattle,encodeBattle} from './single-check.js'
import {currentAt} from './current.js'

for(const [seed,seconds,display] of [[1987,200,'3m 20s'],[197,244,'4m 4s']]){
  test('one kilometre at steady ground speed agrees with elapsed game time, start '+seed,()=>{
    const s=startEncounter(seed,false,0,true,'ocean172-2','manual')
    const {x,y}=s
    assert.equal(s.speed,9)
    const before=structuredClone(s)
    const motion=helmMotion(s)
    const tool=measureTool()
    tool.start()
    tool.place({x,y})
    const angle=motion.course*Math.PI/180
    const end={x:x+1000*Math.sin(angle),y:y+1000*Math.cos(angle)}
    tool.place(end)
    assert.equal(tool.label,'1.00 km')
    assert.equal(travelTime(tool.metres,motion.groundSpeed),'≈ '+display+'\n'+motion.groundSpeed.toFixed(1)+' kn over ground')
    assert.deepEqual(s,before)
    for(let t=1;t<seconds;t++)step(s)
    assert.ok(Math.hypot(s.x-x,s.y-y)<1000)
    step(s)
    assert.equal(s.time,seconds)
    assert.ok(Math.hypot(s.x-x,s.y-y)>=1000)
    assert.ok(Math.hypot(s.x-end.x,s.y-end.y)<motion.groundSpeed*.514444)
  })
}

test('shore stop, drift and long intervals are distinct',()=>{
  const s=startEncounter(1987,false,0,true,'ocean172-2','manual')
  s.speed=0
  assert.match(travelTime(1000,helmMotion(s).groundSpeed),/over ground/)
  s.battle.coastStop=true
  assert.equal(travelTime(1000,helmMotion(s).groundSpeed),'Stopped')
  assert.equal(travelTime(1000,.001),'<0.1 kn\nover ground')
  assert.equal(travelTime(0,9),'')
  assert.match(travelTime(20000,10),/^≈ 1h 4m/)
})

test('ruler uses exact distance even through draft, cancel, save and clear',()=>{
  const r=measureTool()
  r.restore([{x:0,y:0},{x:1004,y:0}])
  assert.equal(r.label,'1.00 km')
  assert.equal(r.metres,1004)
  assert.notEqual(travelTime(1000,9),travelTime(r.metres,9))
  r.start()
  assert.equal(r.metres,0)
  r.cancel()
  assert.equal(r.metres,1004)
  r.clear()
  assert.equal(r.metres,0)
})

test('a scrape uses the current that moved the hull, including after journal replay',()=>{
  const mode='ocean207-2'
  const s=startEncounter(7,false,0,true,mode,'manual')
  s.battle.wake.automatic=true
  const inputs=[[0,mode,0,'manual'],[0,'speed',0],[0,'depth',220]]
  for(const [,key,value] of inputs.slice(1))order(s,key,value)
  function advance(){
    step(s)
    respond(s)
    assert.ok(!s.result)
  }
  while(s.time<107)advance()
  const {x,y}=s
  advance()
  assert.equal(s.speed,0)
  assert.equal(s.battle.pressure.grounded,true)
  const speed=Math.hypot(s.x-x,s.y-y)/.514444
  const course=(Math.atan2(s.x-x,s.y-y)*180/Math.PI+360)%360
  assert.equal(speed.toFixed(1),'0.7')
  for(const state of [s,decodeBattle(encodeBattle(s,inputs)).state]){
    forecast(state)
    const motion=helmMotion(state)
    assert.ok(Math.abs(motion.groundSpeed-speed)<1e-8)
    assert.ok(Math.abs(motion.course-course)<1e-8)
    assert.equal(travelTime(1000,motion.groundSpeed),travelTime(1000,speed))
  }
  // A plain snapshot has no tick history. Use its current depth as before.
  const copy=structuredClone(s)
  const flow=currentAt(copy.battle.current,copy.depth)
  assert.equal(helmMotion(copy).groundSpeed,Math.hypot(flow.x,flow.y)/.514444)
})
