import test from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {pairFrame} from './chart-frame.js'
import {chartCanvas} from './test-support/chart-canvas.js'
import {startEncounter} from './planner.js'
import {step} from './sim.js'

test('Pair tracks the midpoint of Sable and a watched public vessel until the chart mode changes',t=>{
  const canvas=chartCanvas(t)
  const s=startEncounter(1987,false,0,true,'ocean')
  const bergen=s.battle.convoy.members.find(v=>v.id==='G2')
  let plotted
  const map=chart(canvas,p=>plotted=p,null,()=>true)
  function click(offsetX=canvas.clientWidth/2){
    const pointer={offsetX,offsetY:canvas.clientHeight/2,pointerId:1}
    plotted=null
    canvas.onpointerdown(pointer)
    canvas.onpointerup(pointer)
    return plotted
  }
  function centered(id,{x,y}){
    map.draw(s,null,{points:[]},id)
    assert.deepEqual(click(),{x,y})
  }
  function checkPair(){
    centered('G2',{x:(s.x+bergen.x)/2,y:(s.y+bergen.y)/2})
    // Test the actual chart transform, including both ships' horizontal margins.
    assert.ok(click(115).x<=bergen.x+1e-6)
    assert.ok(click(canvas.clientWidth-115).x>=s.x-1e-6)
  }

  map.adjust('reset',s)
  map.adjust('pair',s)
  checkPair()
  const initialY=bergen.y
  for(let i=0;i<200;i++)step(s)
  assert.equal(s.time,200)
  assert.ok(bergen.y>initialY+100)
  checkPair()

  map.adjust('center',s)
  centered('G2',s)
  map.adjust('pair',s)
  checkPair()
  map.adjust('hulls',s)
  centered('G2',bergen)
  map.adjust('pair',s)
  centered('C04',s)
  centered(null,s)
})

test('Pair prioritizes the watched convoy anchor where a public traffic symbol overlaps',t=>{
  const canvas=chartCanvas(t)
  const s=startEncounter(1987,false,0,true,'ocean')
  const watched=s.battle.convoy.members.find(v=>v.id==='G2')
  const traffic=s.contacts.find(v=>v.role==='Traffic')
  const {clientWidth:w,clientHeight:h}=canvas
  const {x,y,scale}=pairFrame(s,watched,w,h)
  // A synthetic crossing places the two 18 px hit areas 12 px apart.
  traffic.x=watched.x+12/scale
  traffic.y=watched.y
  let selected
  const map=chart(canvas,()=>{},id=>selected=id)
  map.adjust('reset',s)
  map.adjust('pair',s)
  map.draw(s,null,{points:[]},watched.id)
  function click(dx){
    selected=null
    const pointer={offsetX:w/2+(watched.x-x)*scale+dx,offsetY:h/2-(watched.y-y)*scale,pointerId:1}
    canvas.onpointerdown(pointer)
    canvas.onpointerup(pointer)
    return selected
  }
  assert.equal(click(24),traffic.id)
  assert.equal(click(0),watched.id)
})

test('Framing from a report can switch ship without toggling off',t=>{
  const canvas=chartCanvas(t)
  const s=startEncounter(1987,false,0,true,'ocean')
  let center,paired
  const map=chart(canvas,point=>center=point,null,()=>true,value=>paired=value)
  const {clientWidth:w,clientHeight:h}=canvas
  map.adjust('reset',s)
  for(const ship of s.battle.convoy.members){
    map.adjust('frame',s)
    map.draw(s,null,{points:[]},ship.id,null,true)
    const pointer={offsetX:w/2,offsetY:h/2,pointerId:1}
    canvas.onpointerdown(pointer)
    canvas.onpointerup(pointer)
    const {x,y}=pairFrame(s,ship,w,h)
    assert.equal(paired,true)
    assert.deepEqual(center,{x,y})
  }
})
