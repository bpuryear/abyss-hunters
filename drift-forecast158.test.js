import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {currentAt} from './current.js'
import {forecast,order,step} from './sim.js'
import {projectHold} from './passage-window.js'

function stopped(mode='ocean158'){
  const s=startEncounter(197,false,0,true,mode,'manual')
  s.speed=s.targetSpeed=0
  return s
}

test('zero through-water speed still drifts in the shallow current',()=>{
  const s=stopped()
  const {x,y}=s,flow=s.battle.current.shallow
  const preview=forecast(s)
  for(let i=0;i<60;i++)step(s)
  assert.equal(s.speed,0)
  assert.ok(Math.hypot(s.x-x-flow.x*60,s.y-y-flow.y*60)<1e-8)
  assert.deepEqual(preview.points.find(p=>p.t===60),{t:60,x:s.x,y:s.y})
})

test('forecast follows live Auto through both layers without mutating the departure',()=>{
  const s=startEncounter(197,false,0,true,'ocean158','auto')
  order(s,'depth',150)
  const before=structuredClone(s),track=[]
  forecast(s,false,(t,x,y)=>{track[t]={x,y}})
  assert.deepEqual(s,before)
  for(let t=1;t<=180;t++){
    const {x,y,depth}=s
    step(s)
    assert.equal(s.depth,Math.min(150,depth+1))
    const v=currentAt(s.battle.current,s.depth)
    const angle=s.heading*Math.PI/180
    assert.ok(Math.hypot(s.x-x-v.x-Math.sin(angle)*s.speed*.514444,
      s.y-y-v.y-Math.cos(angle)*s.speed*.514444)<1e-8,'displacement at '+t)
    assert.deepEqual(track[t],{x:s.x,y:s.y},'forecast at '+t)
  }
})

test('a stopped boat drifting across the outer edge loses its hold window',()=>{
  const s=stopped()
  const {x,y}=s.battle.current.shallow
  const r=s.goal.radius/Math.hypot(x,y)-2.5
  s.x=s.goal.x+x*r
  s.y=s.goal.y+y*r
  s.battle.secured=1
  const preview=projectHold(s,{windows:[]})
  assert.equal(preview.eta,1)
  assert.equal(preview.noWindow,true)
  for(const count of [1,2,0]){
    step(s)
    assert.equal(s.battle.plan.seconds,count)
  }
})

test('legacy Open ocean has no drift and previews leave its state unchanged',()=>{
  const s=stopped('ocean112')
  assert.equal(s.battle.current,undefined)
  const before=structuredClone(s)
  const preview=forecast(s)
  assert.deepEqual(s,before)
  for(const p of preview.points)assert.deepEqual([p.x,p.y],[before.x,before.y])
  for(let t=0;t<180;t++)step(s)
  assert.deepEqual([s.x,s.y],[before.x,before.y])
})
