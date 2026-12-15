import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Euler,PerspectiveCamera,Vector3} from 'three'
import {formationFrame,formationPitch,formationExtent,formationGuide} from './formation.js'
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
function checkView(s,width,height,left,right,fov=46){
  const ships=s.battle.convoy.members
  const free=width-left-right
  const frame=formationFrame(ships,free,height,fov)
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
  for(const [x,y,arrow] of [[0,1,'→'],[1,1,'↘'],[1,0,'↓'],[1,-1,'↙'],[0,-1,'←'],[-1,-1,'↖'],[-1,0,'↑'],[-1,1,'↗']]){
    const guide=formationGuide(members,{x:own.x+x*20000,y:own.y+y*20000})
    assert.equal(guide.direction,arrow+' from center')
  }
})

test('screen direction accounts for foreshortening and suppresses a near-zero reading',()=>{
  const members=[{name:'A',x:10,y:0},{name:'B',x:-10,y:0}]
  assert.equal(formationGuide(members,{x:500,y:1000}).direction,'→ from center')
  assert.equal(formationGuide(members,{x:0,y:4}).direction,'at center')
})
