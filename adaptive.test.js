import {test} from 'node:test'
import assert from 'node:assert/strict'
import {adaptiveScale} from './adaptive.js'

function clock(warm=true){
  const scale=adaptiveScale()
  let now=0
  scale.sample(now,true)
  function tick(dt,count=1,active=true){
    for(let i=0;i<count;i++)assert.equal(scale.sample(now+=dt,active),scale.width)
    return scale.width
  }
  if(warm)tick(20,2)
  return {scale,tick}
}

test('startup and each resume skip exactly two active gaps before reacting',()=>{
  const {tick}=clock(false)
  for(const [cap,next] of [[1080,900],[900,800],[800,640]]){
    assert.equal(tick(550,2),cap)
    assert.equal(tick(50,9),cap)
    assert.equal(tick(50),next)
    tick(5000,2,false)
    assert.equal(tick(5000),next)
  }
})

test('a 33.5 ms average holds and a slower average downshifts',()=>{
  const {tick}=clock()
  assert.equal(tick(33.5,30),1080)
  assert.equal(tick(33.6,15),900)
})

test('a steady 30 fps and mixed 60/20 fps cadence keep the starting resolution',()=>{
  const {tick}=clock()
  assert.equal(tick(1000/30,300),1080)
  for(let i=0;i<300;i++){
    tick(1000/60)
    assert.equal(tick(50),1080)
  }
})

test('persistent overload drops a step before a second and respects the floor',()=>{
  const {tick}=clock()
  assert.equal(tick(40,12),1080)
  assert.equal(tick(40),900)
  assert.equal(tick(40,150),480)
  assert.equal(tick(900,10),480)
})

test('large stalls react immediately and resizing cannot cascade on the next frame',()=>{
  const {tick,scale}=clock()
  assert.equal(tick(160),800)
  assert.equal(tick(500,2),800)
  assert.equal(tick(500),480)
  scale.reset()
  assert.equal(scale.width,1080)
  assert.equal(tick(60000),1080)
  assert.equal(tick(400,2),1080)
  assert.equal(tick(400),640)
})

test('inactive frames neither change the cap nor contribute recovery time',()=>{
  const {tick}=clock()
  tick(160)
  tick(20,180)
  assert.equal(tick(1000,100,false),800)
  assert.equal(tick(3600000),800)
  assert.equal(tick(20,52),800)
  assert.equal(tick(20,150),900)
})

test('sustained headroom recovers gradually to 1920',()=>{
  const {tick}=clock()
  assert.equal(tick(20,199),1080)
  assert.equal(tick(20),1280)
  assert.equal(tick(20,202),1600)
  assert.equal(tick(20,202),1920)
  assert.equal(tick(10,1000),1920)
})

test('repeated failed upgrades back off until a stable upgrade succeeds',()=>{
  const {tick}=clock()
  assert.equal(tick(20,200),1280)
  assert.equal(tick(50,12),1080)
  assert.equal(tick(20,202),1080)
  assert.equal(tick(20,200),1280)
  assert.equal(tick(50,12),1080)
  assert.equal(tick(20,402),1080)
  assert.equal(tick(20,400),1280)
  assert.equal(tick(20,202),1600)
})
