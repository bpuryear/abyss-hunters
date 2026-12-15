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
