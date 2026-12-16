import test from 'node:test'
import assert from 'node:assert/strict'
import {oceanLight} from './ocean-light.js'

test('orbiting the eye changes haze but leaves incident light at a stationary subject alone',()=>{
  const near=oceanLight(20,100,0),far=oceanLight(180,100,0)
  for(const key of ['direct','diffuse','filtered'])assert.equal(near[key],far[key])
  assert.ok(near.haze<far.haze&&near.shafts>far.shafts)
  const surface=oceanLight(180,0,0)
  assert.equal(surface.blue,far.blue)
  assert.ok(surface.direct>far.direct)
})

test('direct light and warm colours attenuate fastest, with bounded exposure and weather',()=>{
  for(const storm of [0,.5,1]){
    let last=oceanLight(0,0,storm)
    assert.deepEqual(last,oceanLight(-1,-10,storm))
    for(let d=1;d<=350;d++){
      const next=oceanLight(d,d,storm)
      for(const key of ['red','green','blue','direct','diffuse','shafts']){
        assert.ok(next[key]>0&&next[key]<last[key],key)
      }
      assert.ok(next.direct<next.diffuse)
      assert.ok(next.red<next.green&&next.green<next.blue)
      assert.ok(next.haze>last.haze)
      last=next
    }
  }
  const calm=oceanLight(38,38,0),storm=oceanLight(38,38,1)
  assert.ok(calm.direct>storm.direct&&calm.haze<storm.haze)
  assert.deepEqual(storm,oceanLight(38,38,1.5))
})
