import test from 'node:test'
import assert from 'node:assert/strict'
import {seabirdTracks} from './seabird-tracks.js'

function sample(east,north,t){
  const birds=[]
  seabirdTracks(east,north,t,(x,y,z,yaw,pitch,roll,scale,phase,power)=>{
    birds.push({x,y,z,yaw,pitch,roll,scale,phase,power})
  })
  return birds
}

test('gannets occupy a sparse disk and remain separated on crossing tracks',()=>{
  let total=0,gliding=0,flapping=0
  for(let i=0;i<500;i++){
    const birds=sample(-791*i,328*i,1103*i)
    total+=birds.length
    for(const [j,b] of birds.entries()){
      assert.ok(Math.hypot(b.x,b.y)<=230)
      assert.ok(b.z>=13&&b.z<=36)
      assert.ok(b.scale>=.9&&b.scale<=1.05)
      assert.ok(b.power>=0&&b.power<=1)
      if(!b.power)gliding++
      if(b.power===1)flapping++
      for(const a of birds.slice(0,j))assert.ok(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)>2)
    }
  }
  assert.ok(total>500*4&&total<500*15)
  assert.ok(gliding>total*.5&&flapping>total*.1)
})

test('changing the eye or replaying patrol seconds preserves chart positions',()=>{
  const start=sample(0,0,0)
  for(const b of start){
    const shifted=sample(b.x+150,b.y-150,0)
    assert.ok(shifted.some(a=>a.scale===b.scale&&Math.hypot(a.x+150,a.y-150)<1e-8))
  }
  sample(-800,250,3900)
  assert.deepEqual(sample(0,0,0),start)
})

test('motion follows the pose through cell boundaries and glide transitions',()=>{
  const dt=.001
  for(let i=0;i<200;i++){
    const t=i*.47,x=i*30,y=-i*28
    const before=sample(x,y,t),after=sample(x,y,t+dt)
    for(const a of before){
      if(Math.hypot(a.x,a.y)>229)continue
      const b=after.find(b=>b.scale===a.scale)
      assert.ok(b)
      const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z
      const speed=Math.hypot(dx,dy,dz)/dt
      assert.ok(speed>=14&&speed<=18)
      assert.ok(Math.abs(Math.atan2(dx,dy)-a.yaw)<.0001)
      assert.ok(Math.abs(Math.asin(dz/(speed*dt))-a.pitch)<.0001)
      assert.ok(Math.abs(a.roll)<.15&&Math.abs(a.roll-b.roll)<.0001)
      assert.ok(Math.abs(b.power-a.power)<3*dt)
      const hz=(b.phase-a.phase)/(2*Math.PI*dt)
      assert.ok(hz>2.8&&hz<3.2)
    }
  }
})
