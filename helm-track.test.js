import test from 'node:test'
import assert from 'node:assert/strict'
import {helmTrack,spokenReading,spokenAlert} from './helm.js'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'

function shore(heading){
  const s=startEncounter(1987,false,0,true,'ocean172-1','manual')
  Object.assign(s,{x:425,y:12343.587890625,heading,targetHeading:heading,
    depth:0,targetDepth:0,speed:0,targetSpeed:0})
  s.battle.coastStop=true
  return s
}

function checkMotion(s){
  const {x,y}=s
  step(s)
  const dx=s.x-x,dy=s.y-y
  const course=(Math.atan2(dx,dy)*180/Math.PI+360)%360
  const speed=Math.hypot(dx,dy)/.514444
  const track=helmTrack(s)
  assert.ok(Math.abs(track.course-course)<1e-6)
  assert.ok(track.text.endsWith(speed.toFixed(1)+' kn'))
}

test('shore stop hides the course diamond and reports no false drift through a pivot',()=>{
  const s=shore(16)
  const {x,y}=s
  step(s)
  assert.deepEqual([s.x,s.y],[x,y])
  assert.deepEqual(helmTrack(s),{text:'Shore stop',course:null})
  order(s,'heading',195)
  step(s)
  assert.equal(s.heading,18)
  assert.deepEqual(helmTrack(s),{text:'Shore stop',course:null})
})

test('a braced restart shows propulsion alone and restores the current once clear',()=>{
  const s=shore(196)
  order(s,'speed',12)
  checkMotion(s)
  assert.equal(s.battle.coastStop,true)
  assert.equal(helmTrack(s).text,'Ground 196° · 0.5 kn')
  for(let i=1;i<24;i++)checkMotion(s)
  assert.equal(s.battle.coastStop,false)
})

test('drifting offshore and scraping the seabed retain a moving course',()=>{
  const s=startEncounter(1987,false,0,true,'ocean172-2','manual')
  s.speed=s.targetSpeed=0
  checkMotion(s)
  assert.equal(s.speed,0)
  const dive=startEncounter(1987,false,0,true,'ocean172-2','manual')
  order(dive,'depth',220)
  while(dive.time<72)step(dive)
  step(dive)
  assert.equal(dive.battle.pressure.grounded,true)
  assert.ok(helmTrack(dive).course!==null)
  assert.match(helmTrack(dive).text,/8\.4 kn$/)
})

test('spoken helm readings retain zero, single units and fractional speeds',()=>{
  assert.equal(spokenReading('heading',0),'0 degrees')
  assert.equal(spokenReading('heading',1),'1 degree')
  assert.equal(spokenReading('heading',359),'359 degrees')
  assert.equal(spokenReading('speed',1),'1 knot')
  assert.equal(spokenReading('speed',9.5),'9.5 knots')
  assert.equal(spokenReading('depth',1),'1 meter')
  assert.equal(spokenReading('depth',40),'40 meters')
})

test('spoken helm alerts use whole units without changing limits',()=>{
  assert.equal(spokenAlert('! Keel <1 m'),'! Keel less than one meter')
  assert.equal(spokenAlert('! Keel 1 m'),'! Keel 1 meter')
  assert.equal(spokenAlert('! Limit 131 m'),'! Limit 131 meters')
  assert.equal(spokenAlert('Water max 6 kn'),'Water max 6 knots')
  assert.equal(spokenAlert('16 kn queued'),'16 knots queued')
  assert.equal(spokenAlert('! Stress 90%'),'! Stress 90%')
})
