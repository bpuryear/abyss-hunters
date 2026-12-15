import test from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {chartCanvas} from './test-support/chart-canvas.js'
import {startEncounter} from './planner.js'
import {step} from './sim.js'
import {respond} from './combat-watch.js'
import {watchView} from './watch-view.js'
import {encodeBattle,decodeBattle} from './single-check.js'

const mode='ocean197-2'
function advance(s,time){
  while(s.time<time&&!s.result){step(s);respond(s)}
  assert.equal(s.time,time)
}

function plot(t){
  const canvas=chartCanvas(t)
  const labels=[],selected=[]
  const ctx=canvas.getContext('2d')
  ctx.fillText=(text,x,y)=>labels.push({text,x,y})
  const map=chart(canvas,()=>assert.fail('inspecting a ship issued a helm order'),
    (id,incident,grouped)=>selected.push({id,grouped:!!grouped}))
  function draw(s){
    labels.length=0
    const view=watchView(s)
    map.adjust('reset',view)
    map.draw(view,null,{points:[]},null)
    return labels.map(l=>l.text)
  }
  function click(prefix){
    const target=labels.find(l=>l.text.startsWith(prefix))
    assert.ok(target,labels.map(l=>l.text).join(' / '))
    const pointer={pointerId:1,offsetX:target.x+ctx.measureText(target.text).width/2,offsetY:target.y-5}
    selected.length=0
    canvas.onpointerdown(pointer)
    canvas.onpointerup(pointer)
    assert.equal(selected.length,1,prefix)
    return selected[0]
  }
  return {draw,click}
}

test('a future separation cannot break up the public convoy marker',t=>{
  const s=startEncounter(5,false,0,true,mode,'manual')
  advance(s,119)
  const {draw,click}=plot(t)
  const before=draw(s)
  assert.ok(before.includes('CONVOY · 3'),before.join(' / '))
  assert.deepEqual(click('CONVOY'),{id:'G2',grouped:true})
  s.battle.convoy.splitAt=120
  assert.deepEqual(draw(s),before)
  assert.deepEqual(click('CONVOY'),{id:'G2',grouped:true})
})

test('the wide chart selects each separated civilian independently before and after reload',t=>{
  const s=startEncounter(5,false,0,true,mode,'manual')
  advance(s,160)
  const raw=encodeBattle(s,[[0,mode,0,'manual']])
  const {draw,click}=plot(t)
  const original=structuredClone(s)
  const labels=draw(s)
  for(const state of [s,decodeBattle(raw).state]){
    assert.deepEqual(draw(state),labels)
    assert.ok(!labels.some(v=>v.startsWith('CONVOY ·')),labels.join(' / '))
    for(const [prefix,id] of [['FJORD · Solo','G1'],['BERGEN · Port hold','G2'],['PUFFIN · Holding back','G3']]){
      assert.deepEqual(click(prefix),{id,grouped:false})
    }
    assert.deepEqual(state,original)
  }
})
