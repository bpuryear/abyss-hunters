import test from 'node:test'
import assert from 'node:assert/strict'
import {terrain} from './terrain.js'
import {chartCanvas} from './test-support/chart-canvas.js'

const origin={x:873.4,y:-315.7}
const w=317,h=219,ratio=1.25,baseScale=.04

function setup(t){
  const ctx=chartCanvas(t).getContext('2d')
  // Each new relief field produces one tint bitmap. The sheet itself is reused.
  let builds=0
  const create=ctx.createImageData
  ctx.createImageData=(...args)=>{builds++;return create(...args)}
  const draw=terrain()
  return ({focus=origin,width=w,height=h,scale=baseScale,dpr=ratio,banks=[]}={})=>{
    let image
    draw({drawImage(sheet,x,y,width,height){
      image={x,y,sx:width/sheet.width,sy:height/sheet.height}
    }},banks,focus,width,height,scale,dpr)
    assert.ok(image)
    return {builds,...image}
  }
}

test('slight zoom and pan reuse the sheet and preserve geographic anchors at fractional DPR',t=>{
  const draw=setup(t)
  const focus={x:origin.x+407.2,y:origin.y-318.5}
  for(const [scale,center] of [[baseScale,origin],[baseScale*1.029,focus],[baseScale*.971,focus]]){
    const frame=draw({scale,focus:center})
    assert.equal(frame.builds,1)
    // The source is drawn at the logical centre plus margin, before the
    // backing store dimensions round up to whole device pixels.
    for(const point of [origin,{x:origin.x-1100,y:origin.y+850}]){
      const px=(128+w/2+(point.x-origin.x)*baseScale)*ratio
      const py=(128+h/2-(point.y-origin.y)*baseScale)*ratio
      assert.ok(Math.abs(frame.x+px*frame.sx-(w/2+(point.x-center.x)*scale))<1e-8)
      assert.ok(Math.abs(frame.y+py*frame.sy-(h/2-(point.y-center.y)*scale))<1e-8)
    }
  }
})

test('relief cache rebuilds for pan past the margin, viewport, pixel density and zoom changes',t=>{
  for(const change of [
    {focus:{...origin,x:origin.x+140/baseScale}},
    {focus:{...origin,y:origin.y-140/baseScale}},
    {width:w+1},{height:h+1},{dpr:1.5},
    {scale:baseScale*1.06},{scale:baseScale*.94}
  ]){
    const draw=setup(t)
    assert.equal(draw().builds,1)
    assert.equal(draw(change).builds,2,JSON.stringify(change))
    assert.equal(draw(change).builds,2)
  }
})

test('crossing a contour interval boundary invalidates even a tiny zoom',t=>{
  for(const boundary of [.022,.05,.2]){
    const draw=setup(t)
    assert.equal(draw({scale:boundary*.995}).builds,1)
    assert.equal(draw({scale:boundary*1.005}).builds,2)
  }
})

test('changing an existing bank invalidates the relief cache',t=>{
  const draw=setup(t)
  const banks=[{x:15,y:310,radius:225}]
  assert.equal(draw({banks}).builds,1)
  assert.equal(draw({banks}).builds,1)
  banks[0].radius++
  assert.equal(draw({banks}).builds,2)
})
