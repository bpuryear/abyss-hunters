import test from 'node:test'
import assert from 'node:assert/strict'
import {flightPass} from './flight-pass.js'
import {kiteScene} from './kite-scene.js'
import {Scene,PerspectiveCamera} from 'three'

const patrol=(time,phase)=>({time,battle:{career:{war:true},c:{region:2},flight:{phase}}})
test('Public approach ignores intent, route and boat movement. No pre-call, recall or legacy aircraft',()=>{
  for(const [t,p] of [[135,'overhead'],[136,'scheduled'],[144,'departed'],[181,'hunt']])
    assert.equal(flightPass(patrol(t,p)),null)
  const s=patrol(140,'overhead'),path=flightPass(s,.3)
  Object.assign(s.battle.flight,{recall:true,investigate:true})
  Object.assign(s,{x:2000,y:-5000,heading:180})
  assert.deepEqual(flightPass(s,.3),path)
  assert.notDeepEqual(flightPass(s,.4),path)
  s.battle.c.region=0
  assert.equal(flightPass(s),null)
  s.battle.c.region=2
  s.battle.career.war=false
  assert.equal(flightPass(s),null)
})
test('Hunt branches continuously from the public pass, hovers, leaves the wash behind and departs',()=>{
  assert.deepEqual(flightPass(patrol(144,'routine')),flightPass(patrol(144,'hunt')))
  const hover=flightPass(patrol(152,'hunt'))
  assert.equal(hover.wash,1)
  assert.equal(hover.x,flightPass(patrol(159,'hunt')).x)
  assert.equal(flightPass(patrol(152,'routine')).wash,0)
  const leave=flightPass(patrol(161,'hunt'))
  assert.ok(leave.x>hover.x&&leave.wash<1&&leave.wash>0)
  assert.equal(flightPass(patrol(163,'hunt')).wash,0)
})
test('One shared rig, no hidden wave samples and one disposal per resource',()=>{
  const scene=new Scene(),camera=new PerspectiveCamera(),rig=kiteScene(scene)
  const [actor,wash]=scene.children
  const resources=new Set(),disposed=[]
  scene.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material)resources.add(o.material)})
  for(const item of resources)item.addEventListener('dispose',()=>disposed.push(item))
  let samples=0
  const draw=p=>rig.draw(p,(v,c)=>v.set(c.x,-(c.depth||0),-c.y),camera,0,true,()=>{samples++;return 0})
  const path=flightPass(patrol(161,'hunt'))
  draw(path)
  assert.equal(samples,0)
  camera.position.set(420,22,-530)
  draw(path)
  assert.ok(samples&&wash.visible&&actor.visible)
  assert.ok(wash.position.x<actor.position.x)
  const count=samples
  draw(null)
  assert.ok(!actor.visible&&!wash.visible)
  assert.equal(count,samples)
  rig.dispose()
  assert.equal(scene.children.length,0)
  assert.equal(disposed.length,resources.size)
  assert.deepEqual(new Set(disposed),resources)
})
