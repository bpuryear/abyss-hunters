import test from 'node:test'
import assert from 'node:assert/strict'
import {overlap,covered,seaFrame} from './scene-bounds.js'
import {chart} from './chart.js'
import {startEncounter} from './planner.js'
import {chartCanvas} from './test-support/chart-canvas.js'

test('fractional CSS panel edges clip to canvas even with an offset origin',()=>{
  const area={left:15.5,top:45,width:100,height:80}
  const panel=overlap(area,{left:78.75,right:150,top:11,bottom:85})
  assert.deepEqual(panel,{left:63.25,right:100,top:0,bottom:40})
  assert.ok(covered([panel],63.25,0))
  assert.ok(!covered([panel],63,0))
  assert.ok(!covered([panel],65,40))
  assert.equal(overlap(area,{left:0,right:15.5,top:0,bottom:99}),undefined)
})

test('framing uses the inner edges once and leaves corner controls alone',()=>{
  const left={top:220,bottom:425,right:301,side:'left'}
  const right={top:116,bottom:590,left:604,side:'right'}
  const corner={top:0,bottom:90,left:300,side:'right'}
  assert.deepEqual(seaFrame(960,720,[left,right,{...right,left:620},corner]),
    {chart:301,sidebar:356,free:303,height:720})
  assert.deepEqual(seaFrame(960,720,[corner]),{chart:0,sidebar:0,free:960,height:720})
})

test('a panel blocks chart clicks and opening mid-click cancels the order',t=>{
  const canvas=chartCanvas(t),orders=[],blocks=[]
  let captured
  canvas.setPointerCapture=id=>{captured=id}
  canvas.hasPointerCapture=id=>id===captured
  canvas.releasePointerCapture=id=>{assert.equal(id,captured);captured=null}
  const map=chart(canvas,p=>orders.push(p),null,undefined,undefined,null,null,null,null,()=>blocks)
  const state=startEncounter(1987,false,0,true,'ocean166-0','manual')
  map.adjust('reset',state)
  map.draw(state,null,{points:[]})
  const p={pointerId:8,offsetX:70,offsetY:70}
  canvas.onpointerdown(p)
  blocks.push({left:68,top:0,right:89,bottom:100})
  canvas.onpointerup(p)
  assert.deepEqual(orders,[])
  captured=null
  canvas.onpointerdown(p)
  assert.equal(captured,null)
  blocks.pop()
  canvas.onpointerdown(p)
  canvas.onpointerup(p)
  assert.equal(orders.length,1)
  orders.length=0
  for(const cancel of [()=>canvas.onblur(),()=>canvas.onpointercancel(p),()=>map.adjust('in'),()=>map.setInset(true)]){
    canvas.onpointerdown(p)
    assert.equal(captured,8)
    cancel()
    assert.equal(captured,null)
    canvas.onpointerup(p)
  }
  assert.deepEqual(orders,[])
})
