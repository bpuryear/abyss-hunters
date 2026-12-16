import {wakeLift,submergedLift} from './hull-water.js'
import {waterColumn} from './pressure.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {wakeTrail} from './wake.js'

const pose=(time,changes={})=>({
  time,x:100,y:300+time*8,heading:0,depth:38,speed:16,battle:{c:{region:2}},...changes
})
function setup(){
  const scene=new Scene(),trail=wakeTrail(scene)
  function draw(s,time=s.time,enabled=true){
    trail.underwater(s,time,enabled,1080)
    const wash=scene.getObjectByName('Sable submerged wash')
    assert.ok(wash?.material.isShaderMaterial)
    return wash
  }
  return {trail,draw}
}
function path(wash){
  const points=wash.material.uniforms.path.value
  assert.equal(points.length,9)
  assert.ok(points.every(p=>p.isVector4&&p.toArray().every(Number.isFinite)))
  return points
}
function near(point,x,y,z){
  for(const [i,value] of [x,y,z].entries())
    assert.ok(Math.abs(point.getComponent(i)-value)<1e-5,point.toArray()+' expected '+[x,y,z])
}

test('submerged wash holds the previous stern in chart space through a turn and dive',()=>{
  const {trail,draw}=setup()
  const first=pose(0)
  trail.sample(first)
  first.x=777
  first.depth=12
  const s=pose(1,{x:108,y:300,heading:90,depth:39})
  trail.sample(s)
  const wash=draw(s)
  assert.ok(wash.visible)
  const [now,past]=path(wash)
  near(now,0,0,42.5)
  // East-facing boat. The old stern lies south, one metre up and eight metres west.
  near(past,42.5,1,8)
  assert.ok(now.w>0&&past.w>0)
})

test('long sessions preserve the same fractional wash phase and local history',()=>{
  function uniforms(epoch,offset){
    const {trail,draw}=setup()
    for(let j=-8;j<=2;j++)trail.sample(pose(j,{time:epoch+j}))
    const now=epoch+offset
    const wash=draw(pose(offset,{time:now}),now)
    assert.ok(wash.visible)
    const {clock,firstAge,duration}=wash.material.uniforms
    return {phase:Math.fround(clock.value),firstAge:firstAge.value,duration:duration.value,
      points:path(wash).map(p=>p.toArray())}
  }
  // Check both sides of the seed wrap, including a fractional frame too
  // short to survive conversion of an absolute timestamp to float32.
  for(const offset of [-1/1024,0,1/1024,.625]){
    const short=uniforms(8,offset)
    const late=uniforms(86400,offset)
    assert.deepEqual(late,short)
    assert.equal(late.phase,(8+offset)%8)
  }
})

test('fractional wash excludes the future tick and stays fixed on repeated paused draws',()=>{
  const {trail,draw}=setup()
  for(let i=0;i<=4;i++)trail.sample(pose(i))
  const s=pose(4,{y:300+3.25*8})
  const wash=draw(s,3.25)
  const points=path(wash)
  near(points[0],0,0,42.5)
  near(points[1],0,0,44.5)
  near(points[2],0,0,52.5)
  const snapshot=points.map(p=>p.toArray())
  for(let i=0;i<3;i++)assert.deepEqual(path(draw(s,3.25)).map(p=>p.toArray()),snapshot)
})

test('surface camera hides wash without losing history and reset removes it immediately',()=>{
  const {trail,draw}=setup()
  for(let i=0;i<=3;i++)trail.sample(pose(i))
  const wash=draw(pose(3))
  assert.ok(wash.visible)
  assert.equal(draw(pose(3),3,false).visible,false)
  assert.ok(draw(pose(3)).visible)
  near(path(wash)[1],0,0,50.5)
  trail.reset()
  assert.equal(wash.visible,false)
  const stopped=pose(4,{speed:0})
  trail.sample(stopped)
  assert.equal(draw(stopped).visible,false)
})

test('a stop cuts new emissions while earlier wash ages out',()=>{
  const {trail,draw}=setup()
  for(let i=0;i<=3;i++)trail.sample(pose(i))
  const stop=time=>pose(time,{y:324,speed:0})
  trail.sample(stop(4))
  const wash=draw(stop(4))
  assert.ok(wash.visible)
  const points=path(wash)
  assert.equal(points[0].w,0)
  assert.ok(points[1].w>0)
  for(let i=5;i<=15;i++)trail.sample(stop(i))
  assert.equal(draw(stop(15)).visible,false)
})

test('restored course and continuous sampling produce identical submerged history',()=>{
  const live=setup(),restored=setup()
  for(let i=0;i<=200;i++){
    const s=pose(i,{speed:10+i%6,depth:20+i/5,heading:(330+i)%360})
    live.trail.sample(s)
    if(i>=163)restored.trail.sample(s)
  }
  const s=pose(200,{speed:12,depth:60,heading:170})
  const snapshot=wash=>Object.fromEntries(Object.entries(wash.material.uniforms).map(([k,u])=>[k,u.value]))
  assert.deepEqual(snapshot(live.draw(s)),snapshot(restored.draw(s)))
  const jump={...s,time:202}
  live.trail.sample(jump)
  assert.equal(live.draw(jump).visible,false)
})

test('each release uses the rendered hull height at its own depth',()=>{
  const scene=new Scene(),trail=wakeTrail(scene)
  const first=pose(0,{depth:10}),last=pose(1,{depth:12})
  trail.sample(first)
  trail.sample(last)
  trail.underwater(last,1,true,900,depth=>depth*.25)
  const [live,old]=path(scene.getObjectByName('Sable submerged wash'))
  near(live,0,3,42.5)
  near(old,0,4.5,50.5)
})

test('wash follows a shallow keel while older releases keep their local floor after restore',()=>{
  const scene=new Scene(),trail=wakeTrail(scene)
  const battle={c:{region:2},relief164:2,index:0,footprint172:true}
  const now=pose(1,{x:1790,y:-15040,depth:8,battle})
  const old={...now,time:0,y:now.y-20}
  const gap=waterColumn(now).clearance,prior=waterColumn(old).clearance
  assert.ok(gap>0&&gap<.25)
  const bottom=-5
  const lift=d=>submergedLift(8,bottom,d)
  assert.ok(Math.abs(lift(gap)-lift(prior))>1e-5)
  for(const {time,x,y,heading,depth,speed} of [old,now])
    trail.sample({time,x,y,heading,depth,speed})
  trail.underwater(now,1,true,900,wakeLift(now,bottom,gap))
  const [live,previous]=path(scene.getObjectByName('Sable submerged wash'))
  near(live,0,lift(gap),42.5)
  near(previous,0,lift(prior),62.5)
})
