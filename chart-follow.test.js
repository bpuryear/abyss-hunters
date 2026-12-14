import test from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {startEncounter} from './planner.js'
import {step} from './sim.js'

test('Hull scale tracks a moving public convoy member until Follow Sable',t=>{
  // Exercise the real pointer-to-world conversion without rasterizing the chart.
  const noop=()=>{}
  const ctx=new Proxy({
    measureText:text=>({width:text.length*8}),
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})
  },{get:(obj,key)=>obj[key]??noop})
  const canvas={clientWidth:978,clientHeight:510,getContext:()=>ctx,
    classList:{toggle:noop},setPointerCapture:noop}
  const stubs={document:{createElement:()=>({getContext:()=>ctx})},
    devicePixelRatio:1,Path2D:class{moveTo(){}lineTo(){}}}
  for(const [key,value] of Object.entries(stubs)){
    const prior=Object.getOwnPropertyDescriptor(globalThis,key)
    t.after(()=>prior?Object.defineProperty(globalThis,key,prior):delete globalThis[key])
    globalThis[key]=value
  }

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
