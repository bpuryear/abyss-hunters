import {test} from 'node:test'
import assert from 'node:assert/strict'
import {qualityFor,renderScale} from './graphics.js'

test('an explicit graphics preset overrides both older preferences',()=>{
  for(const quality of ['balanced','high','adaptive','economy']){
    const prefs=Object.freeze({quality,eco:true,nativeWater:true})
    assert.equal(qualityFor(prefs),quality)
    assert.equal(qualityFor({quality}),quality)
  }
})

test('missing or invalid presets preserve the legacy graphics priority',()=>{
  assert.equal(qualityFor(),'balanced')
  assert.equal(qualityFor(null),'balanced')
  for(const quality of [undefined,null,'unknown',false]){
    assert.equal(qualityFor({quality,eco:true,nativeWater:true}),'economy')
    assert.equal(qualityFor({quality,eco:true}),'economy')
    assert.equal(qualityFor({quality,eco:false,nativeWater:true}),'high')
    assert.equal(qualityFor({quality}),'balanced')
  }
})

test('economy halves the width up to 480 pixels independently of DPR and cap',()=>{
  assert.equal(renderScale(640,2,true),.5)
  assert.equal(renderScale(960,1,true),.5)
  assert.equal(renderScale(1920,3,true,240),.25)
})

test('regular rendering respects DPR, double density and the 3840 pixel limit',()=>{
  assert.equal(renderScale(1280,undefined,false),1)
  assert.equal(renderScale(1280,0,false),1)
  assert.equal(renderScale(1280,1.5,false),1.5)
  assert.equal(renderScale(1280,3,false),2)
  assert.equal(renderScale(2560,2,false),1.5)
  assert.equal(renderScale(5120,1,false),.75)
})

test('an optional width cap can lower the scale without lifting other limits',()=>{
  assert.equal(renderScale(1920,2,false,1440),.75)
  assert.equal(renderScale(1280,1,false,1920),1)
  assert.equal(renderScale(2560,2,false,4096),1.5)
})
