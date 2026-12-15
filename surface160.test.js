import test from 'node:test'
import assert from 'node:assert/strict'
import {moveConvoy,newConvoy} from './convoy.js'
import {initGroundTrack,surfaceMotion} from './surface-motion.js'

const knot=.514444,rad=Math.PI/180
function vector(angle,speed){
  return Object.freeze({x:Math.sin(angle*rad)*speed,y:Math.cos(angle*rad)*speed})
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const delta=(a,b)=>Math.abs((a-b+540)%360-180)
function check(v,prior){
  assert.ok(v.groundSpeed>=0&&v.course>=0&&v.course<360)
  assert.ok(v.heading>=0&&v.heading<360&&delta(v.heading,prior.heading)<=.60000001)
  const d=vector(v.course,v.groundSpeed*knot)
  assert.ok(Math.hypot(v.x-prior.x-d.x,v.y-prior.y-d.y)<1e-8)
}

test('measured surface track reflects both engine and water motion at all headings',()=>{
  for(let yaw=0;yaw<360;yaw+=15)for(let angle=0;angle<360;angle+=30){
    const flow=vector(angle,.87)
    for(const speed of [0,1,9,12]){
      const v={x:12450,y:-5900,heading:yaw,speed}
      initGroundTrack(v,flow)
      const initial=vector(v.course,v.groundSpeed*knot),drive=vector(yaw,speed*knot)
      assert.ok(Math.hypot(initial.x-drive.x-flow.x,initial.y-drive.y-flow.y)<1e-8)
      const prior={...v}
      surfaceMotion(v,flow,yaw)
      check(v,prior)
      const thrust=vector(v.heading,speed*knot)
      assert.ok(Math.hypot(v.x-prior.x-flow.x-thrust.x,v.y-prior.y-flow.y-thrust.y)<1e-8)
    }
  }
})

test('a ship recovers its requested track after a reversing crossflow with bounded turns',()=>{
  for(const yaw of [0,15,90,170,225,355]){
    const v={x:0,y:0,heading:yaw,speed:9}
    for(const current of [.25,-.6,.87,-.87,0]){
      const flow=vector(yaw+90,current)
      for(let t=0;t<120;t++){
        const prior={...v}
        surfaceMotion(v,flow,yaw)
        check(v,prior)
      }
      assert.ok(delta(v.course,yaw)<1,'course '+v.course+' requested '+yaw)
      assert.ok(v.groundSpeed>8)
    }
  }
})

test('temporary obstructions arrest drift safely and a released ship rejoins under varying flow',()=>{
  for(let angle=0;angle<360;angle+=30)for(const gap of [165,220,350]){
    const g=newConvoy(1),lead=g.members[0]
    g.flow=vector(angle,.87)
    g.service=0
    const p=Object.freeze({x:lead.x+gap*Math.tan(lead.heading*rad),y:lead.y+gap})
    let held
    for(let t=1;t<=200;t++){
      const prior={...lead}
      moveConvoy(g,t,[p])
      check(lead,prior)
      assert.ok(p.y-lead.y>=165-1e-8)
      if(t===100)held={...lead}
    }
    assert.equal(lead.job,'Yielding')
    assert.equal(lead.groundSpeed,0)
    assert.equal(distance(lead,held),0)
    for(let t=201;t<=800;t++)moveConvoy(g,t)
    assert.ok(lead.y>held.y+1000)
    assert.ok(g.members.every(m=>m.job==='Under way'))
  }
})

test('engine trouble keeps drift while explicit port holds and anchors resist it',()=>{
  for(let angle=0;angle<360;angle+=45){
    const flow=vector(angle,.87)
    const g={...newConvoy(1),flow,delay:1,service:120}
    const liner=g.members[1]
    liner.speed=1
    for(let t=1;t<=120;t++){
      const before={...liner}
      moveConvoy(g,t)
      const thrust=vector(liner.heading,knot)
      check(liner,before)
      assert.ok(Math.hypot(liner.x-before.x-flow.x-thrust.x,liner.y-before.y-flow.y-thrust.y)<1e-8)
    }
    g.berthHold=true
    for(let t=121;t<=180;t++)moveConvoy(g,t)
    assert.equal(liner.job,'Port hold')
    assert.equal(liner.groundSpeed,0)
    for(let t=181;t<=2400;t++)moveConvoy(g,t)
    for(const v of g.members){
      assert.equal(v.job,'At anchor')
      assert.equal(v.groundSpeed,0)
    }
  }
})

test('finite travel caps include following current and preserve the displayed track',()=>{
  for(const speed of [0,1,9])for(const limit of [0,.001,.5,2,6]){
    const v={x:0,y:0,heading:90,speed}
    const prior={...v}
    surfaceMotion(v,{x:.87,y:0},90,false,limit)
    check(v,prior)
    assert.ok(Math.abs(distance(v,prior)-Math.min(speed*knot+.87,limit))<1e-8)
  }
})
