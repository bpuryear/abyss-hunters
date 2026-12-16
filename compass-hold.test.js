import test from 'node:test'
import assert from 'node:assert/strict'
import {compassHold} from './compass-hold.js'
import {viewAngle} from './view-angle.js'

const radians=degrees=>degrees*Math.PI/180
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-12,actual+' vs '+expected)

test('hold follows fractional turns across north in both directions and ignores normal sway',()=>{
  const hold=compassHold()
  assert.equal(hold.update(350,.1),.1)
  hold.set(true)
  assert.equal(hold.update(359.75,.2),.2)
  close(hold.update(.5,-.1),.2+radians(.75))
  hold.set(true)
  close(hold.update(358,.01),.2-radians(1.75))
  close(hold.update(358,-.2),.2-radians(1.75))
})

test('orbit drag changes the held bearing and releasing hands off the displayed pose once',()=>{
  const hold=compassHold()
  let orbit=radians(30)
  function bearing(heading,normal){
    const az=orbit+hold.update(heading,normal)
    return viewAngle({x:-Math.sin(az),z:-Math.cos(az)},heading)
  }
  hold.set(true)
  assert.equal(bearing(350,radians(10)),310)
  assert.equal(bearing(20,0),310)
  orbit+=radians(25)
  assert.equal(bearing(45,-.03),285)
  orbit+=hold.set(false)
  assert.equal(hold.set(false),0)
  assert.equal(bearing(45,-.03),285)
  assert.equal(bearing(55,-.03),295)
  assert.equal(hold.update(56,.05),.05)
  hold.set(true)
  assert.equal(hold.update(57,.1),.1)
})

test('cancel before the first frame and reset during a turn discard all offsets',()=>{
  const hold=compassHold()
  hold.set(true)
  assert.equal(hold.set(false),0)
  hold.set(true)
  hold.update(23,.1)
  hold.update(44,.2)
  hold.reset()
  assert.equal(hold.update(88,-.1),-.1)
  assert.equal(hold.set(false),0)
})

test('the six metre forward aim point does not move the compass during zoom or a turn',()=>{
  const hold=compassHold()
  hold.set(true)
  const orbit=2.18
  let bearing
  for(const [heading,radius] of [[36,85],[72,64],[108,20],[225,240],[359,71],[0,92]]){
    const yaw=hold.update(heading,.03,orbit,radius)
    if(bearing===undefined)close(yaw,.03)
    const actual=viewAngle({x:-radius*Math.sin(orbit+yaw),z:-6-radius*Math.cos(orbit+yaw)},heading)
    bearing??=actual
    assert.equal(actual,bearing)
  }
})

test('rejoining after a fixed pass preserves the last compass direction',()=>{
  const hold=compassHold()
  const orbit=2.18
  hold.set(true,{heading:110,orbit,direction:{x:1,z:0}})
  const angle=orbit+hold.update(111,.1,orbit,80)
  assert.equal(viewAngle({x:-80*Math.sin(angle),z:-6-80*Math.cos(angle)},111),200)
})

test('reading the photo entry adjustment leaves the held bearing intact',()=>{
  const hold=compassHold()
  assert.equal(hold.adjustment,0)
  hold.set(true)
  hold.update(355,.03,.4,105)
  const held=hold.update(25,-.02,.4,105)
  close(hold.adjustment-.02,held)
  close(hold.update(25,.06,.4,105),held)
  close(hold.adjustment+.06,held)
  hold.reset()
  assert.equal(hold.adjustment,0)
})
