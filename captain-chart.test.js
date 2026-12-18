import test from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {chartCanvas} from './test-support/chart-canvas.js'
import {startCareerPatrol} from './captain-patrol.js'
import {mailSite,pierSite} from './captain-calendar.js'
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
  const stack=[]
  c.save=()=>stack.push([dash,c.strokeStyle])
  c.restore=()=>{[dash,c.strokeStyle]=stack.pop()}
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
    if(!target){
      assert.ok(labels.some(label=>label.includes('EAST EXIT')))
      assert.deepEqual(routes,[])
      return
    }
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

function transferLabels(t,width=1440,height=900){
  const canvas=chartCanvas(t)
  Object.assign(canvas,{clientWidth:width,clientHeight:height})
  const map=chart(canvas),labels=[]
  canvas.getContext('2d').fillText=(text,x,y)=>labels.push({text,x,y})
  return (s,caption,detail)=>{
    labels.length=0
    const before=structuredClone(s)
    map.adjust('reset',s)
    map.draw(s,null)
    assert.deepEqual(s,before)
    const titles=labels.filter(l=>l.text.includes('OPTIONAL'))
    const ranges=labels.filter(l=>/ · (IN RANGE|OUTSIDE)$/.test(l.text))
    assert.deepEqual(titles.map(l=>l.text),caption?[caption]:[])
    assert.deepEqual(ranges.map(l=>l.text),detail?[detail]:[])
    if(detail)assert.ok(ranges[0].y>titles[0].y)
    return labels.map(l=>l.text)
  }
}

const lark='LARK · OPTIONAL MAIL',pier='WEST PIER · OPTIONAL'
for(const [mission,caption,action,due] of [
  ['explore',lark,'takeMail',900],['recovery',pier,'takeSupplies',1200]
]){
  test(caption+' keeps the inclusive boundary but retires an unreachable pickup',t=>{
    const draw=transferLabels(t,1920,1080)
    const s=startCareerPatrol(mission,mission==='explore',mission==='explore'?7:10)
    if(mission==='recovery')s.battle.career.pickup.at=590
    const site=mission==='explore'?mailSite(due):pierSite
    Object.assign(s,{time:due-1,x:site.x,y:site.y+400.01})
    draw(s,caption,'401 m S · OUTSIDE')
    s.time=due
    const labels=draw(s)
    if(mission==='explore')assert.ok(labels.includes('LARK'))
    s.y=site.y+400
    draw(s,caption,'400 m S · IN RANGE')
    const late=structuredClone(s)
    late.time++
    draw(late)
    assert.ok(order(s,action))
    draw(s)
  })
}

test('Lark direction points from Sable to the current mail position',t=>{
  const draw=transferLabels(t),s=startCareerPatrol('explore',true)
  s.time=600
  const site=mailSite(s.time)
  for(const [dx,dy,bearing] of [
    [0,200,'N'],[200,200,'NE'],[200,0,'E'],[200,-200,'SE'],
    [0,-200,'S'],[-200,-200,'SW'],[-200,0,'W'],[-200,200,'NW']
  ]){
    Object.assign(s,{x:site.x-dx,y:site.y-dy})
    draw(s,lark,(dx&&dy?283:200)+' m '+bearing+' · IN RANGE')
  }
  Object.assign(s,{x:site.x,y:site.y})
  draw(s,lark,'0 m · IN RANGE')
  // At reset the 26 km frame spans 800 px. Straddle 26 px of separation.
  s.x-=844
  draw(s,lark,'844 m E · OUTSIDE')
  s.x-=2
  draw(s,lark)
})

test('assigned pickups keep their regular captions even at zero separation',t=>{
  const draw=transferLabels(t)
  for(const mission of ['onward','replacement']){
    const s=startCareerPatrol(mission)
    const {x,y,name}=s.battle.career.pickup
    Object.assign(s,{x,y})
    assert.ok(draw(s).some(line=>line.startsWith(name.toUpperCase()+' · PICKUP · ')))
  }
})

for(const mission of ['raider','wolf','sweep']){
  test(mission+' keeps the exit marker separate from manual steering',t=>{
    const s=startCareerPatrol(mission)
    advance(s,188)
    const heading=s.heading
    checkRoute(t,s)(null,false)
    advance(s,205)
    assert.equal(s.heading,heading)
  })
}

for(const west of [false,true])test('wartime circle matches the world radius and reports signed clearance · '+(west?'West':'East'),t=>{
  const s=startCareerPatrol('raider')
  if(west)assert.ok(order(s,'selectExit'))
  const canvas=chartCanvas(t)
  Object.assign(canvas,{clientWidth:1440,clientHeight:900})
  const map=chart(canvas),c=canvas.getContext('2d'),labels=[],rings=[]
  c.fillText=text=>labels.push(text)
  let radius
  c.beginPath=()=>{radius=null}
  c.arc=(x,y,r)=>{radius=r}
  c.stroke=()=>{if(radius&&c.strokeStyle==='#ffce77')rings.push(radius)}
  map.adjust('reset',s)
  for(const [offset,label] of [[15.2,'16 m to edge'],[0,'Inside at edge'],[-15.9,'15 m inside']]){
    labels.length=rings.length=0
    s.x=s.goal.x+s.goal.radius+offset
    s.y=s.goal.y
    const before=structuredClone(s)
    map.draw(s,null)
    assert.deepEqual(s,before)
    assert.ok(rings.some(r=>Math.abs(r-s.goal.radius*800/26000)<1e-6))
    assert.ok(labels.includes(label),labels.join(' | '))
  }
})
