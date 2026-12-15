import test from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {startEncounter} from './planner.js'
import {chartCanvas} from './test-support/chart-canvas.js'

// Record the actual canvas calls, including the final marker drawn over
// ship symbols. No rasterizer or simulated time advancement is needed.
for(const mini of [false,true]){
  test('elapsed trace and projected route stay distinct on '+(mini?'inset':'full chart'),t=>{
    const canvas=chartCanvas(t),c=canvas.getContext('2d')
    const map=chart(canvas)
    const s=startEncounter(1987,false,0,true,'ocean')
    map.adjust('reset',s)
    if(mini){
      map.setInset(true)
      canvas.clientWidth=280
      canvas.clientHeight=210
    }
    const w=canvas.clientWidth,h=canvas.clientHeight
    const scale=Math.min((w-(mini?30:80))/40000,(h-(mini?50:100))/26000)
    // Deliberately align both lines so the second half remains projected only.
    s.x=0;s.y=3000
    const projected={x:4000,y:5000,t:60}
    const midpoint=[w/2+2000*scale,h/2-1000*scale]
    let path,events
    c.beginPath=()=>{path=[]}
    c.moveTo=c.lineTo=(x,y)=>path.push([x,y])
    c.arc=(x,y,r)=>path.push([x,y,r])
    c.stroke=()=>events.push({stroke:c.strokeStyle,path})
    c.fill=()=>events.push({fill:c.fillStyle,path})
    c.fillText=(text,x,y)=>events.push({text,x,y,ink:c.fillStyle})
    const draw=()=>{
      events=[]
      map.draw(s,null,{points:[projected]})
      return events.find(e=>e.text==='RUN · ESTIMATE')
    }
    assert.equal(draw(),undefined)
    s.battle.wake={run:{span:4,start:s.time-6,anchors:[{x:0,y:3000},projected]}}
    const label=draw()
    assert.ok(label&&label.x<=w&&label.x>=c.measureText(label.text).width&&label.y>=13)
    const trace=events.find(e=>e.stroke?.startsWith(label.ink)&&e.path.length===7)
    assert.ok(trace)
    assert.deepEqual(trace.path[0],[w/2,h/2])
    assert.deepEqual(trace.path.at(-1),midpoint)
    const forecast=events.find(e=>e.stroke&&e.path.length===2&&
      e.path[1][0]===w/2+4000*scale&&e.path[1][1]===h/2-2000*scale)
    assert.ok(forecast)
    assert.notEqual(forecast.stroke,label.ink)
    assert.deepEqual(forecast.path[0],trace.path[0])
    assert.ok(events.indexOf(trace)>events.indexOf(forecast))
    const marker=events.find(e=>e.fill===label.ink&&e.path[0]?.length===3)
    assert.deepEqual(marker.path[0].slice(0,2),midpoint)
    s.battle.wake.run=null
    assert.equal(draw(),undefined)
    assert.ok(!events.some(e=>e.stroke===trace.stroke||e.fill===label.ink))
  })
}

test('inset caption clears the trace and an occupied alternate row',t=>{
  const canvas=chartCanvas(t),c=canvas.getContext('2d'),map=chart(canvas)
  const s=startEncounter(1987,false,0,true,'ocean')
  const selected=s.contacts.find(v=>v.id==='C04')
  map.adjust('reset',s)
  map.setInset(true)
  canvas.clientWidth=330
  canvas.clientHeight=270
  function row(){
    let baseline
    c.fillText=(text,x,y)=>{if(text==='PETREL')baseline=y}
    map.draw(s,selected.id,{points:[]})
    assert.ok(Number.isFinite(baseline))
    return baseline
  }
  const original=row()
  s.battle.wake={run:{span:12,start:s.time,anchors:[s,selected]}}
  assert.equal(row(),original)
  s.battle.wake.run.start-=15
  assert.ok(row()<original-13)
  const other=s.contacts.find(v=>v.id==='C05')
  other.x=selected.x-4000
  other.y=selected.y+2900
  assert.ok(row()>original+13)
  s.battle.wake.run=null
  assert.equal(row(),original)
})
