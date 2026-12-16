import {test} from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {waterColumn} from './pressure.js'
import {depthAhead} from './depth-ahead.js'

const start=r=>startEncounter(1987,false,0,true,'ocean166-'+r,'manual')

for(let r=0;r<4;r++){
  test('Depth ahead follows live turns and dives in region '+r,()=>{
    const s=start(r)
    order(s,'heading',85)
    order(s,'depth',195)
    const before=structuredClone(s)
    const samples=depthAhead(s)
    assert.deepEqual(s,before)
    let trackMetres=0
    for(let t=0;t<=360;t++){
      if(t){
        const {x,y}=s
        step(s)
        trackMetres+=Math.hypot(s.x-x,s.y-y)
        if(s.result){
          assert.equal(s.result,'loss')
          assert.equal(samples.length,t)
          return
        }
        respond(s)
      }
      const {floor,clearance,limit}=waterColumn(s)
      assert.deepEqual(samples[t],{t,trackMetres,depth:s.depth,floor,clearance,limit,
        grounded:s.battle.pressure.grounded,coastStop:!!s.battle.coastStop,x:s.x,y:s.y})
    }
    assert.equal(samples.length,361)
  })
}

test('Depth ahead ends at the remaining deadline and requires regional terrain',()=>{
  const s=start(1)
  s.time=s.deadline-3
  assert.deepEqual(depthAhead(s).map(p=>p.t),[0,1,2,3])
  assert.deepEqual(depthAhead({}),[])
})

test('The profile records the same forced shore stop as the live helm',()=>{
  const s=start(1)
  Object.assign(s,{x:425,y:12332,heading:2,targetHeading:2,depth:0,targetDepth:0,speed:12,targetSpeed:12})
  const samples=depthAhead(s)
  for(let t=1;t<=10;t++){
    step(s)
    assert.deepEqual([samples[t].coastStop,samples[t].x,samples[t].y],
      [!!s.battle.coastStop,s.x,s.y])
  }
  assert.ok(s.battle.coastStop)
})

test('An uninterrupted Norway dive matches both warning times in the profile',()=>{
  const s=start(2)
  order(s,'depth',220)
  const points=depthAhead(s)
  let grounded
  while(!s.result&&s.time<360){
    step(s)
    if(!s.result)respond(s)
    if(s.battle.pressure.grounded)grounded??=s.time
  }
  assert.equal(s.result,'loss')
  assert.equal(points.find(p=>p.grounded).t,grounded)
  assert.equal(points.at(-1).t+1,s.time)
})
