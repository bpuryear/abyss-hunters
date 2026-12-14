import {test} from 'node:test'
import assert from 'node:assert/strict'
import {frameMeter} from './frame-meter.js'

test('active 2s stalls count in full even when p95 hides the outlier',()=>{
  const meter=frameMeter()
  assert.equal(meter.sample(0,true),'Measuring…')
  for(let i=1;i<=50;i++)meter.sample(i*20,true)
  assert.equal(meter.sample(3000,true),'17.0 FPS · p95 20.0 ms · max 2000.0 ms')
  assert.deepEqual(meter.snapshot(),{count:51,elapsedMs:3000,fps:17,p95:20,worst:2000})
  for(let i=3020;i<=13000;i+=20)meter.sample(i,true)
  assert.deepEqual(meter.snapshot(),{count:500,elapsedMs:10000,fps:50,p95:20,worst:20})
})

test('paused callbacks and the resume gap never become frame samples',()=>{
  const meter=frameMeter()
  meter.sample(0,true,'External')
  meter.sample(400,true,'External')
  assert.equal(meter.sample(500,false,'External'),'Paused')
  assert.equal(meter.sample(516,false,'External'),null)
  assert.equal(meter.snapshot(),null)
  assert.equal(meter.sample(2516,true,'External'),'Measuring…')
  assert.equal(meter.snapshot(),null)
  for(let i=1;i<=25;i++){
    const text=meter.sample(2516+i*20,true,'External')
    if(i<25)assert.equal(text,null)
    else assert.match(text,/^50\.0 FPS/)
  }
})

test('mode changes and explicit resets start fresh, invalid timestamps are ignored',()=>{
  const meter=frameMeter()
  meter.sample(0,true,'Chart')
  meter.sample(10,true,'Chart')
  assert.equal(meter.sample(20,true,'Crew'),'Measuring…')
  for(const t of [NaN,Infinity,10,20])assert.equal(meter.sample(t,true,'Crew'),null)
  assert.equal(meter.snapshot(),null)
  meter.sample(60,true,'Crew')
  assert.equal(meter.snapshot().fps,25)
  meter.reset()
  assert.equal(meter.sample(90000,true,'Crew'),'Measuring…')
  assert.equal(meter.snapshot(),null)
})

test('nearest rank and time window work independently of the callback rate',()=>{
  const meter=frameMeter()
  for(let i=0;i<=2000;i++)meter.sample(i*5,true)
  assert.equal(meter.snapshot().count,2000)
  meter.sample(23000,true)
  assert.deepEqual(meter.snapshot(),{count:1,elapsedMs:13000,fps:1000/13000,p95:13000,worst:13000})
  meter.reset()
  for(let i=0;i<=20;i++)meter.sample(i*(i+1)/2,true)
  assert.equal(meter.snapshot().p95,19)
})
