import test from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {chartCanvas} from './test-support/chart-canvas.js'
import {startCareerPatrol} from './captain-patrol.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

// Compare the endpoint of the actual gold stroke to the transfer or gate
// in world space. A label alone cannot establish which line was drawn.
function checkRoute(t,s){
  const canvas=chartCanvas(t)
  canvas.clientWidth=1440
  canvas.clientHeight=900
  const c=canvas.getContext('2d'),map=chart(canvas)
  map.adjust('reset',s)
  let path,dash=[]
  const routes=[],labels=[]
  c.setLineDash=d=>{dash=d}
  c.beginPath=()=>{path=[]}
  c.moveTo=c.lineTo=(x,y)=>path.push([x,y])
  c.stroke=()=>{
    if(c.strokeStyle==='#ffce77'&&dash.join()==='7,5'&&path.length===2)routes.push(path)
  }
  c.fillText=text=>labels.push(text)
  return (target,pickup)=>{
    routes.length=labels.length=0
    map.draw(s,null)
    assert.equal(labels.some(line=>line.includes('PICKUP')),pickup)
    const [[x,y],[u,v]]=routes[0]
    const dx=target.x-s.x,dy=target.y-s.y
    assert.ok(Math.abs((u-x)*dy+(v-y)*dx)<1e-5)
    assert.ok((u-x)*dx-(v-y)*dy>0)
    const scale=Math.hypot(u-x,v-y)/Math.hypot(dx,dy)
    assert.ok(Math.abs(scale-800/26000)<1e-6)
  }
}
function advance(s,until){
  while(!s.result&&s.time<until){step(s);respond(s)}
  assert.equal(s.time,until)
}

for(const [mission,heading,time] of [['ferry',22,451],['onward',22,447],['replacement',335,463]]){
  test(mission+' follows the pickup, then the selected return',t=>{
    const s=startCareerPatrol(mission),c=s.battle.career
    const draw=checkRoute(t,s),target=c.ferry??c.pickup
    draw(target,true)
    order(s,'heading',heading)
    advance(s,180)
    assert.ok(order(s,'selectExit'))
    draw(target,true)
    advance(s,time)
    assert.equal(target.at,time)
    draw(s.goal,false)
  })
}
for(const mission of ['free','explore'])test(mission+' never assigns a passing vessel',t=>{
  const s=startCareerPatrol(mission,true)
  checkRoute(t,s)(s.goal,false)
})
test('a lapsed pickup releases its route without giving a new helm order',t=>{
  const s=startCareerPatrol('replacement'),draw=checkRoute(t,s)
  advance(s,1199)
  draw(s.battle.career.pickup,true)
  const before=s.targetHeading
  advance(s,1200)
  assert.equal(s.targetHeading,before)
  draw(s.goal,false)
})
