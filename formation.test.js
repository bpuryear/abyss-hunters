import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Euler,PerspectiveCamera,Vector3} from 'three'
import {formationFrame,formationPitch,formationExtent,formationGuide,fixedFormation,fitsFormation,resumeFormation} from './formation.js'
import {groupModel} from './group-models.js'
import {floatPose} from './float.js'
import {startEncounter} from './planner.js'
import {step} from './sim.js'

const radians=Math.PI/180
const up=new Vector3(0,1,0)
const bounds=new Map(['liner','bergen','tug'].map(kind=>
  [kind,new Box3().setFromObject(groupModel(kind),true)]))

// Project all eight corners of each real mesh's local bounds, including
// wave attitude. A convex camera frustum containing them contains the mesh.
function checkView(s,width,height,left,right,fov=46,held){
  const ships=s.battle.convoy.members
  const free=width-left-right
  const frame=held??formationFrame(ships,free,height,fov)
  const label=[s.battle.c.seed,s.time,width,height,left,right,fov].join('/')
  const heading=s.heading*radians
  const world=v=>new Vector3(v.x-s.x,s.depth+2.3,s.y-v.y).applyAxisAngle(up,heading)
  const origin=world(frame)
  const camera=new PerspectiveCamera(fov,width/height,.25,6000*Math.max(2,frame.radius/480))
  camera.setViewOffset(width,height,Math.round((right-left)/2),0,width,height)
  camera.position.setFromSphericalCoords(frame.radius,Math.PI/2-formationPitch,Math.PI/2+heading).add(origin)
  camera.lookAt(origin)
  camera.updateMatrixWorld()
  function pixel(p){
    const ndc=p.clone().project(camera)
    assert.ok(ndc.z>-1&&ndc.z<1,label+' depth clipping')
    return {x:(ndc.x+1)*width/2,y:(1-ndc.y)*height/2}
  }
  assert.ok(Math.abs(pixel(origin).x-(left+free/2))<=.501,label+' pivot')
  for(const ship of ships){
    const box=bounds.get(ship.id==='G2'?'bergen':ship.kind)
    const tug=ship.kind==='tug'
    const pose=floatPose(ship.x,-ship.y,-ship.heading*radians,tug?42:148,tug?11:22,s.time,s.storm??0)
    const rotation=new Euler(pose.pitch,heading-ship.heading*radians,pose.roll,'YXZ')
    const center=world(ship)
    center.y+=pose.heave
    for(const a of [box.min,box.max])for(const b of [box.min,box.max])for(const c of [box.min,box.max]){
      const p=pixel(new Vector3(a.x,b.y,c.z).applyEuler(rotation).add(center))
      assert.ok(p.x>=left+.08*free&&p.x<=width-right-.08*free,label+' panel clearance '+ship.name)
      assert.ok(p.y>=.15*height&&p.y<=.85*height,label+' vertical clearance '+ship.name)
    }
    // North is screen-right. A one-metre span at each waterline has a
    // different perspective scale according to its east-west displacement.
    const depth=frame.radius-(ship.x-frame.x)*Math.cos(formationPitch)
    const expected=height/(2*Math.tan(fov*radians/2)*depth)
    const actual=pixel(world({...ship,y:ship.y+1})).x-pixel(world(ship)).x
    assert.ok(Math.abs(actual-expected)<1e-7,label+' perspective '+ship.name)
  }
  return ships.map(v=>pixel(world(v)))
}

for(const [seed,mode,times] of [[1987,'ocean',[0,132,333]],[145,'crossing',[0,543,942,967]]]){
  test(mode+' '+seed+' · formation clears both panels throughout civilian manoeuvres',()=>{
    const s=startEncounter(seed,mode==='crossing',0,true,mode)
    for(const time of times){
      while(s.time<time&&!s.result)step(s)
      assert.equal(s.time,time)
      assert.equal(s.battle.convoy.members.length,3)
      const before=structuredClone(s.battle.convoy)
      for(const view of [[1280,720,0,0],[1280,720,0,314],[1280,720,386,314],
        [1024,768,436,298],[1440,900,533,0],[1920,1080,650,329,38]]){
        checkView(s,...view)
      }
      assert.deepEqual(s.battle.convoy,before)
    }
  })
}

test('formation ocean reaches every corner with asymmetric panels and ultrawide screens',()=>{
  for(const [w,h,offset] of [[1152,510,-92],[1280,510,150],[3200,510,-460],[3840,1080,0]]){
    const r=2100,camera=new PerspectiveCamera(46,w/h,.25,30000)
    const extent=formationExtent(r,w,h,offset,camera.fov)
    camera.setViewOffset(w,h,offset,0,w,h)
    camera.position.setFromSphericalCoords(r,Math.PI/2-formationPitch,Math.PI/3)
    camera.lookAt(0,0,0)
    camera.updateMatrixWorld()
    for(const x of [-1,1])for(const y of [-1,1]){
      const ray=new Vector3(x,y,0).unproject(camera).sub(camera.position).normalize()
      const sea=camera.position.clone().addScaledVector(ray,-camera.position.y/ray.y)
      assert.ok(sea.length()<extent)
    }
  }
})

test('formation guide uses the widest pair and the framing pivot, independent of the followed ship',()=>{
  const members=[{name:'A',x:0,y:0},{name:'B',x:300,y:400},{name:'C',x:20,y:80}]
  const own={x:150,y:200}
  assert.deepEqual(formationGuide(members,own),{pair:'A–B',span:500,direction:'at center'})
  for(const [x,y,direction] of [[0,1,'right'],[1,1,'lower right'],[1,0,'below'],[1,-1,'lower left'],[0,-1,'left'],[-1,-1,'upper left'],[-1,0,'above'],[-1,1,'upper right']]){
    const guide=formationGuide(members,{x:own.x+x*20000,y:own.y+y*20000})
    assert.equal(guide.direction,direction)
  }
})

test('screen direction accounts for foreshortening and suppresses a near-zero reading',()=>{
  const members=[{name:'A',x:10,y:0},{name:'B',x:-10,y:0}]
  assert.equal(formationGuide(members,{x:500,y:1000}).direction,'right')
  assert.equal(formationGuide(members,{x:0,y:4}).direction,'at center')
})

test('a fixed frame stays chart-relative during a full turn and depth change',()=>{
  const s=startEncounter(371,true,0,true,'crossing')
  while(s.time<186)step(s)
  const frame=fixedFormation(s.battle.convoy.members,639,510)
  const project=()=>checkView(s,1280,510,347,294,46,frame)
  const initial=project()
  for(const heading of [350,359,0,1,10,90,180,270]){
    Object.assign(s,{heading,x:heading*24,y:heading*-12,depth:heading/2})
    project().forEach(({x,y},i)=>{
      assert.ok(Math.hypot(initial[i].x-x,initial[i].y-y)<1e-6)
    })
  }
})

test('371 · stopped Puffin holds position, then all ships fit during a compressed release',()=>{
  const s=startEncounter(371,true,0,true,'crossing')
  while(s.time<186)step(s)
  const ships=s.battle.convoy.members
  const held=fixedFormation(ships,639,510)
  const initial=checkView(s,1280,510,347,294,46,held)[2]
  while(s.time<216)step(s)
  assert.equal(ships[2].speed,0)
  assert.ok(fitsFormation(held,ships,639,510))
  const now=checkView(s,1280,510,347,294,46,held)[2]
  assert.ok(Math.hypot(initial.x-now.x,initial.y-now.y)<1e-6)
  while(s.time<347&&fitsFormation(held,ships,639,510))step(s)
  assert.ok(s.time<347)
  for(let i=0;i<22;i++){
    const frame=resumeFormation(held,ships,639,510,i/32)
    assert.ok(fitsFormation(frame,ships,639,510))
    checkView(s,1280,510,347,294,46,frame)
    step(s)
  }
  assert.equal(resumeFormation(held,ships,639,510,.7),undefined)
})

test('widening the inset immediately protects the hulls and the guide uses the held pivot',()=>{
  const s=startEncounter(92,true,0,true,'crossing')
  const ships=s.battle.convoy.members
  const held=fixedFormation(ships,986,510)
  assert.equal(fitsFormation(held,ships,400,510),false)
  for(let i=0;i<43;i++){
    const frame=resumeFormation(held,ships,400,510,i/60)
    checkView(s,1280,510,586,294,46,frame)
  }
  for(let i=0;i<60;i++)step(s)
  assert.equal(formationGuide(ships,held,held).direction,'at center')
  assert.notEqual(formationGuide(ships,held).direction,'at center')
})
