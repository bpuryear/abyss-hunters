import {moss,until} from './test-support/moss.js'
import {chart} from './chart.js'
import {startCareerPatrol} from './captain-patrol.js'
import {forecast,order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {watchView} from './watch-view.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {chartCanvas} from './test-support/chart-canvas.js'
import {weaponMarker,weaponTrail} from './chart-weapon.js'

for(const type of ['torpedo','vls'])test(type+' marks the launch point, remaining course, heading and impact',t=>{
  const ctx=chartCanvas(t).getContext('2d')
  const X=x=>400+x*2,Y=y=>300-y*2
  const track={type,x:10,y:15,heading:90,from:{x:-10,y:15},to:{x:40,y:15},impact:false,age:-6.2}
  const points=[],turns=[],rings=[]
  ctx.moveTo=ctx.lineTo=ctx.translate=(x,y)=>points.push([x,y])
  ctx.rotate=r=>turns.push(r)
  ctx.arc=(x,y,r)=>rings.push(r)
  weaponTrail(ctx,track,X,Y)
  assert.deepEqual(points,[[420,270],[480,270],[380,270],[420,270]])
  const label=type==='vls'?'VLS':'TORPEDO'
  const live=weaponMarker(ctx,track,X,Y)
  assert.equal(live.text,label+' · Estimate · Report in 7 s')
  assert.deepEqual(points[4],[420,270])
  assert.deepEqual(turns,[Math.PI/2])
  points.length=0
  const hit={...track,...track.to,impact:true,age:1}
  rings.length=0
  weaponTrail(ctx,hit,X,Y)
  assert.deepEqual(points,[])
  assert.deepEqual(rings,[])
  assert.equal(weaponMarker(ctx,hit,X,Y).text,label+' · IMPACT')
  assert.ok(rings.at(-1)>15)
})

for(const [mission,id,kind,name,target] of [
  ['wolf','C04','single','TORPEDO',/PETREL/],
  ['raider','C05','vls','VLS',/KELDA/]
])test('live chart keeps own boat and contact labels through '+name+' run',t=>{
  const state=startCareerPatrol(mission,false,7)
  const canvas=chartCanvas(t)
  canvas.clientWidth=1440
  canvas.clientHeight=900
  const map=chart(canvas)
  map.adjust('reset',state)
  function wait(seconds){
    while(seconds--){step(state);respond(state)}
  }
  function labels(){
    const text=[]
    canvas.getContext('2d').fillText=value=>text.push(value)
    map.draw(watchView(state),id,forecast(state))
    return text.join(' | ')
  }
  for(let i=0;i<4&&!state.battle.seen164[id];i++){
    order(state,'survey','Sonar')
    wait(12)
  }
  state.battle.selected=id
  order(state,'prepare',kind)
  wait(state.battle.prepared.readyAt-state.time)
  assert.doesNotMatch(labels(),/TORPEDO|VLS|RUN · ESTIMATE/)
  assert.notEqual(order(state,'fire'),false)
  const seconds=state.battle.pending-state.time
  const middle=Math.floor(seconds/2)
  for(const [interval,status] of [[0,'Estimate · Report in '+seconds+' s'],[middle,'Estimate · Report in '+(seconds-middle)+' s'],[seconds-middle,'IMPACT']]){
    wait(interval)
    const text=labels()
    assert.doesNotMatch(text,/RUN · ESTIMATE/)
    assert.match(text,/SABLE/)
    assert.match(text,target)
    assert.ok(text.includes(name+' · '+status),text)
    if(interval===0){
      // Exercise the exterior inset in the same watch, with and without a sighting.
      map.setInset(true)
      canvas.clientWidth=330
      canvas.clientHeight=270
      const ctx=canvas.getContext('2d'),strokes=[]
      ctx.stroke=()=>strokes.push(ctx.strokeStyle)
      const course=kind==='vls'?'#ffb16b':'#74e7ff'
      assert.doesNotMatch(labels(),/RUN · ESTIMATE/)
      assert.ok(strokes.includes(course))
      strokes.length=0
      state.battle.seen164[id]=false
      assert.doesNotMatch(labels(),/RUN · ESTIMATE/)
      assert.ok(!strokes.includes(course))
      map.setInset(false)
      canvas.clientWidth=1440
      canvas.clientHeight=900
      assert.doesNotMatch(labels(),/TORPEDO|VLS|RUN · ESTIMATE/)
      state.battle.seen164[id]=true
    }
  }
})

for(const type of ['torpedo','vls'])for(const mini of [false,true])
test(type+' stays on course over both hulls and between them, mini='+mini,t=>{
  const ctx=chartCanvas(t).getContext('2d'),same=n=>n
  const track={type,heading:90,from:{x:0,y:0},to:{x:400,y:0},impact:false,age:-5}
  for(const x of [0,12,20,24,30,38,200,370,380,389,400]){
    const origins=[],rings=[],turns=[]
    ctx.translate=(a,b)=>origins.push([a,b])
    ctx.arc=(a,b)=>rings.push([a,b])
    ctx.rotate=a=>turns.push(a)
    const mark=weaponMarker(ctx,{...track,x,y:0},same,same,mini,0,0)
    assert.deepEqual(origins,[[x,0]])
    assert.deepEqual([mark.x,mark.y],[x,0])
    const gap=Math.min(x,400-x)
    assert.deepEqual(rings,gap<(mini?25:38)?[[0,0]]:[])
    assert.deepEqual(turns,gap>(mini?15:24)?[Math.PI/2]:[])
  }
})

test('a named wreck needs its own public confirmation and visible track',t=>{
  const {s}=moss(true)
  const canvas=chartCanvas(t)
  canvas.clientWidth=1440
  canvas.clientHeight=900
  const map=chart(canvas)
  map.adjust('reset',s)
  function labels(){
    const text=[]
    canvas.getContext('2d').fillText=value=>text.push(value)
    map.draw(watchView(s),s.battle.selected,forecast(s))
    return text.join(' | ')
  }
  const b=s.battle,confirmed=b.career.engagements
  assert.match(labels(),/KELDA · WRECK/)
  for(const entry of [{id:'C04',sunkAt:72},{id:'C05',sunkAt:73}]){
    b.career.engagements=[entry]
    assert.doesNotMatch(labels(),/KELDA · WRECK/)
  }
  b.career.engagements=confirmed
  b.selected=null
  until(s,78)
  assert.doesNotMatch(labels(),/IMPACT/)
  assert.match(labels(),/KELDA · WRECK/)
  until(s,191)
  assert.match(labels(),/KELDA · WRECK/)
  until(s,192)
  assert.doesNotMatch(labels(),/KELDA|WRECK/)
})
