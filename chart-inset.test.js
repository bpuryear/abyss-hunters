import test from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {chartCanvas} from './test-support/chart-canvas.js'
import {pairFrame} from './chart-frame.js'
import {startEncounter} from './planner.js'
import {step} from './sim.js'

function setup(t){
  const canvas=chartCanvas(t)
  const {clientWidth:width,clientHeight:height}=canvas
  const s=startEncounter(1987,false,0,true,'ocean')
  const watched=s.battle.convoy.members.find(v=>v.id==='G2')
  let plotted,paired
  const map=chart(canvas,p=>plotted=p,null,()=>true,value=>paired=value)
  function draw(w=width,h=height){
    canvas.clientWidth=w
    canvas.clientHeight=h
    map.draw(s,null,{points:[]},watched.id)
  }
  const point=(dx=0,dy=0)=>({pointerId:1,offsetX:canvas.clientWidth/2+dx,offsetY:canvas.clientHeight/2+dy})
  function click(dx){
    plotted=null
    canvas.onpointerdown(point(dx))
    canvas.onpointerup(point(dx))
    assert.ok(plotted)
    return plotted
  }
  // Recover the actual transform from two world coordinates under the pointer.
  function frame(){
    const {x,y}=click(0)
    return {x,y,scale:60/(click(60).x-x),paired}
  }
  function wheel(){
    canvas.onwheel({...point(),deltaY:-1,preventDefault(){}})
  }
  function drag(){
    canvas.onpointerdown(point())
    canvas.onpointermove(point(32,18))
    canvas.onpointerup(point(32,18))
  }
  map.adjust('reset',s)
  map.adjust('pair',s)
  draw()
  const expected=pairFrame(s,watched,width,height)
  const initial=frame()
  assert.equal(initial.paired,true)
  assert.equal(initial.x,expected.x)
  assert.equal(initial.y,expected.y)
  assert.ok(Math.abs(initial.scale-expected.scale)<1e-10)
  return {s,map,draw,frame,wheel,drag,initial}
}

for(const [w,h] of [[280,210],[560,360]]){
  test('inset wheel and drag preserve full chart pair at '+w+' × '+h,t=>{
    const {map,draw,frame,wheel,drag,initial}=setup(t)
    map.setInset(true)
    draw(w,h)
    const inset=frame()
    assert.equal(inset.paired,false)
    wheel()
    const zoomed=frame()
    if(w<315)assert.deepEqual(zoomed,inset)
    else assert.ok(zoomed.scale>inset.scale)
    drag()
    assert.notEqual(frame().x,zoomed.x)
    map.setInset(false)
    draw()
    assert.deepEqual(frame(),initial)
  })
}

for(const gesture of ['wheel','drag']){
  test('full chart '+gesture+' detaches tracking and keeps the manual transform',t=>{
    const controls=setup(t)
    const {initial,s,frame,draw}=controls
    controls[gesture]()
    const manual=frame()
    assert.equal(manual.paired,false)
    if(gesture==='wheel'){
      assert.equal(manual.x,initial.x)
      assert.equal(manual.y,initial.y)
      assert.ok(Math.abs(manual.scale/initial.scale-1.3)<1e-10)
    }else{
      assert.ok(Math.abs((initial.x-manual.x)*initial.scale-32)<1e-8)
      assert.ok(Math.abs((manual.y-initial.y)*initial.scale-18)<1e-8)
      assert.ok(Math.abs(manual.scale-initial.scale)<1e-10)
    }
    for(let i=0;i<60;i++)step(s)
    draw()
    assert.deepEqual(frame(),manual)
  })
}
