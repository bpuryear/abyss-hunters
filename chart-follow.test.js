import test from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {chartCanvas} from './test-support/chart-canvas.js'
import {startEncounter} from './planner.js'
import {step} from './sim.js'

test('Hull scale tracks a moving public convoy member until Follow Sable',t=>{
  const canvas=chartCanvas(t)
  const s=startEncounter(1987,false,0,true,'ocean')
  const [fjord,bergen,puffin]=s.battle.convoy.members
  const pointer={offsetX:canvas.clientWidth/2,offsetY:canvas.clientHeight/2,pointerId:1}
  let result,plot=false
  const map=chart(canvas,p=>result=p,id=>result=id,()=>plot)
  function centerClick(watched,plotting){
    plot=plotting
    result=null
    map.draw(s,null,{points:[]},watched)
    canvas.onpointerdown(pointer)
    canvas.onpointerup(pointer)
    return result
  }
  function centered(watched,{x,y}){
    assert.deepEqual(centerClick(watched,true),{x,y})
  }

  map.adjust('reset',s)
  map.adjust('hulls',s)
  const startY=bergen.y
  centered(bergen.id,bergen)
  assert.equal(centerClick(bergen.id,false),bergen.id)
  for(let i=0;i<200;i++)step(s)
  assert.equal(s.time,200)
  assert.ok(bergen.y>startY+100)
  centered(bergen.id,bergen)
  assert.equal(centerClick(bergen.id,false),bergen.id)
  centered(puffin.id,puffin)
  centered('C04',s)
  centered(fjord.id,fjord)
  map.adjust('center',s)
  centered(bergen.id,s)
})

test('wartime chart keeps its departure origin until the captain moves it or resumes far away',async t=>{
  const {startCareerPatrol}=await import('./captain-patrol.js')
  const s=startCareerPatrol('wolf'),canvas=chartCanvas(t)
  let plotted
  const map=chart(canvas,p=>plotted=p,null,()=>true)
  function center(id){
    map.draw(s,id,{points:[]})
    const pointer={offsetX:canvas.clientWidth/2,offsetY:canvas.clientHeight/2,pointerId:1}
    plotted=null
    canvas.onpointerdown(pointer)
    canvas.onpointerup(pointer)
    return plotted
  }
  for(const action of ['reset','resume']){
    map.adjust(action,s)
    assert.deepEqual(center('C05'),{x:0,y:0})
    map.navigate('ArrowLeft')
    const pan=center('C04')
    assert.ok(pan.x<0)
    map.setInset(true)
    assert.deepEqual(center('C05'),{x:0,y:3000})
    map.setInset(false)
    assert.deepEqual(center('C05'),pan)
  }
  s.y=14500
  map.adjust('resume',s)
  assert.deepEqual(center(),{x:s.x,y:s.y})
  s.y+=100
  assert.equal(center().y,14500)
  map.adjust('center',s)
  assert.equal(center().y,s.y)
})
