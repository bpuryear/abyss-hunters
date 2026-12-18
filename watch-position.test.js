import test from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {chartCanvas} from './test-support/chart-canvas.js'
import {startCareerPatrol} from './captain-patrol.js'
import {watchOverlap} from './watch-history.js'
import {watchView} from './watch-view.js'

const left={left:10,top:112,right:486,bottom:704}
const right={left:954,top:112,right:1430,bottom:796}

test('Sable takes priority over inspection when the two marks are on opposite sides',()=>{
  const own={left:448,right:490,top:250,bottom:286}
  const selected={left:1160,right:1210,top:350,bottom:386}
  assert.ok(watchOverlap(left,{own,selected})>watchOverlap(right,{own,selected}))
  assert.ok(watchOverlap(right,{selected})>watchOverlap(left,{selected}))
  assert.equal(watchOverlap(left,{own:{...own,top:705,bottom:741}}),0)
  assert.equal(watchOverlap(left,{}),watchOverlap(right,{}))
})

test('Watch uses only current, visible chart hits at CSS scale and never issues orders',t=>{
  const s=startCareerPatrol('raider'),canvas=chartCanvas(t)
  const map=chart(canvas,assert.fail,assert.fail)
  canvas.clientWidth=1440
  canvas.clientHeight=900
  canvas.getBoundingClientRect=()=>({left:0,top:0,width:1440,height:900})
  globalThis.devicePixelRatio=2
  map.adjust('reset',s)
  s.battle.selected='C04'
  function paint(){
    const view=watchView(s)
    map.draw(view,view.battle.selected)
    return map.watchMarks(view)
  }
  const unknown=paint()
  assert.equal(unknown.selected,undefined)
  s.battle.seen164.C04=true
  const before=structuredClone(s)
  const known=paint()
  assert.deepEqual(s,before)
  assert.deepEqual(known.own,unknown.own)
  assert.equal(watchOverlap(right,known),1)
  assert.equal(watchOverlap(left,known),0)
  canvas.hidden=true
  assert.equal(map.watchMarks(watchView(s)),undefined)
  canvas.hidden=false
  delete s.battle.seen164.C04
  assert.deepEqual(map.watchMarks(watchView(s)),unknown)
  assert.deepEqual(paint(),unknown)
})

test('Watch protects Sable, then the pending crew decision, then the inspected contact',()=>{
  const own={left:80,right:120,top:300,bottom:320}
  const decision={left:1090,right:1420,top:140,bottom:260}
  const selected={left:1200,right:1240,top:310,bottom:330}
  const both={own,decision,selected}
  assert.ok(watchOverlap(left,both)>watchOverlap(right,both))
  const split={decision,selected:own}
  assert.ok(watchOverlap(left,split)<watchOverlap(right,split))
  assert.equal(watchOverlap(left,{decision}),0)
  assert.ok(watchOverlap(right,{decision})>0)
})
