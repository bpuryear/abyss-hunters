import test from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {chartCanvas} from './test-support/chart-canvas.js'
import {pairFrame} from './chart-frame.js'
import {startEncounter} from './planner.js'
import {step} from './sim.js'

function setup(t){
  const canvas=chartCanvas(t)
  canvas.style={}
  const {clientWidth:w,clientHeight:h}=canvas
  const s=startEncounter(1987,false,0,true,'ocean')
  const events=[]
  let paired,plot=true
  const map=chart(canvas,p=>events.push(p),id=>events.push(id),()=>plot,v=>paired=v)
  const point=(x=0,y=0)=>({pointerId:1,offsetX:canvas.clientWidth/2+x,offsetY:canvas.clientHeight/2+y})
  function draw(id='G2',width=w,height=h,projection={points:[]}){
    canvas.clientWidth=width
    canvas.clientHeight=height
    map.draw(s,null,projection,id)
  }
  function click(x){
    canvas.onpointerdown(point(x))
    canvas.onpointerup(point(x))
    return events.at(-1)
  }
  function frame(){
    const {x,y}=click(0)
    return {x,y,scale:60/(click(60).x-x),paired}
  }
  function panZoom(){
    canvas.onwheel({...point(70,33),deltaY:-1,preventDefault(){}})
    canvas.onpointerdown(point())
    canvas.onpointermove(point(36,-18))
    canvas.onpointerup(point(36,-18))
  }
  map.adjust('reset',s)
  draw()
  return {canvas,map,s,w,h,draw,point,events,click,frame,panZoom,setPlot:value=>plot=value}
}

for(const inset of [null,[280,210],[560,360]]){
  test('Return to manual pan and zoom after civilian look '+(inset?.join(' × ')??'on full chart'),t=>{
    const {map,s,draw,frame,panZoom}=setup(t)
    const original=frame()
    panZoom()
    const manual=frame()
    assert.notEqual(manual.x,original.x)
    assert.notEqual(manual.y,original.y)
    assert.ok(manual.scale>original.scale)
    const restore=map.bookmark()
    map.adjust('frame',s)
    draw('G1')
    assert.ok(frame().paired)
    draw('G3')
    assert.notEqual(frame().x,manual.x)
    if(inset){
      map.setInset(true)
      draw('G3',...inset)
      panZoom()
    }
    restore()
    if(inset)map.setInset(false)
    draw()
    assert.deepEqual(frame(),manual)
  })
}

test('Restored pair follows the previous member at its current position after resize',t=>{
  const {map,s,w,h,draw,frame,panZoom}=setup(t)
  map.adjust('frame',s)
  draw('G2')
  const original=frame()
  const restore=map.bookmark()
  map.adjust('hulls',s)
  draw('G3')
  panZoom()
  for(let i=0;i<50;i++)step(s)
  restore()
  draw('G2',w+100,h+80)
  const current=frame()
  const expected=pairFrame(s,s.battle.convoy.members[1],w+100,h+80)
  assert.ok(current.paired)
  assert.notEqual(current.y,original.y)
  assert.equal(current.x,expected.x)
  assert.equal(current.y,expected.y)
  assert.ok(Math.abs(current.scale-expected.scale)<1e-10)
})

test('Return cancels a pending pointer release and clears the old ship hit area before redraw',t=>{
  const {map,s,canvas,draw,point,events,click,setPlot}=setup(t)
  const restore=map.bookmark()
  setPlot(false)
  map.adjust('hulls',s)
  draw('G2')
  assert.equal(click(0),'G2')
  events.length=0
  canvas.onpointerdown(point())
  restore()
  canvas.onpointerup(point())
  assert.deepEqual(events,[])
  canvas.onpointermove(point())
  assert.equal(canvas.style.cursor,'crosshair')
})

test('Return clears a plotting preview even when its repaint is still queued',t=>{
  const {map,s,canvas,draw,point,w,h}=setup(t)
  const old=Object.getOwnPropertyDescriptor(globalThis,'requestAnimationFrame')
  t.after(()=>old?Object.defineProperty(globalThis,'requestAnimationFrame',old):delete globalThis.requestAnimationFrame)
  let repaint
  globalThis.requestAnimationFrame=fn=>{repaint=fn;return 1}
  const restore=map.bookmark()
  map.adjust('frame',s)
  let used=false
  const projection={points:[],get warning(){used=true}}
  draw('G1',w,h,projection)
  assert.ok(used)
  canvas.onpointermove(point(120,20))
  used=false
  draw('G1',w,h,projection)
  assert.equal(used,false)
  restore()
  draw('G2',w,h,projection)
  assert.ok(used)
  used=false
  repaint()
  assert.ok(used)
})
