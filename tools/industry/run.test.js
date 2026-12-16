import {test} from 'node:test'
import assert from 'node:assert/strict'
import {advance,guide,start,stations,strait,ice,rad,transfer} from './run.js'
const neutral={turn:0,power:0}
for(const stops of [stations,strait,ice])for(const hz of [20,60,120])test(stops[0].name+' transfers require arrival and a stopped launch at '+hz+' Hz',()=>{
  const s=start(stops)
  for(let i=0;i<stops.length;i++){
    assert.equal(transfer(s),false)
    s.auto=true
    for(let k=0;k<hz*60&&!guide(s).ready;k++){
      advance(s,1/hz,neutral)
      assert.ok(!s.limit)
    }
    assert.ok(guide(s).ready)
    assert.equal(transfer(s),true)
    assert.equal(s.auto,false)
    assert.equal(s.step,i+1)
  }
  assert.equal(guide(s),null)
  assert.equal(transfer(s),false)
})
test('manual steering releases helm, overspeed blocks work and exclusion stops travel',()=>{
  const s=start()
  s.auto=true
  advance(s,.01,{power:0,turn:1})
  assert.equal(s.auto,false)
  const site=stations[0]
  Object.assign(s,{x:site.gate[0],z:site.gate[1],speed:3})
  assert.equal(guide(s).inside,true)
  assert.equal(transfer(s),false)
  Object.assign(s,{x:site.x,z:site.z+49,heading:0,speed:8})
  for(let i=0;i<20&&!s.limit;i++)advance(s,.02,neutral)
  assert.equal(s.limit,true)
  assert.equal(s.speed,0)
  assert.ok(s.z>=site.z+site.l+10)
})
test('the entire ice transfer circle clears each station and its fender margin',()=>{
  for(const {name,gate:[x,z],range} of ice)for(const a of ice){
    const cs=Math.cos(a.bearing*rad),sn=Math.sin(a.bearing*rad)
    const dx=x-a.x,dz=z-a.z
    const across=Math.abs(dx*cs+dz*sn)-a.w-10
    const along=Math.abs(dz*cs-dx*sn)-a.l-10
    assert.ok(Math.hypot(Math.max(0,across),Math.max(0,along))>range,name+' near '+a.name)
  }
})
