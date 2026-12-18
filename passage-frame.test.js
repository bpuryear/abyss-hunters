import test from 'node:test'
import assert from 'node:assert/strict'
import {pairFrame,passageFrame} from './chart-frame.js'
import {startEncounter} from './planner.js'
import {comparePassages} from './passage-review.js'
import {step,order} from './sim.js'
import {decodeBattle,encodeBattle} from './single-check.js'

function proposal(s){
  const {goal,current,alternate}=comparePassages(s)
  return {goal,current:current.projection,proposed:alternate.projection}
}

function check(s,draft,w,h){
  const frame=passageFrame(s,draft,w,h)
  const {x,y,scale}=frame
  assert.ok(Number.isFinite(scale)&&scale>0&&scale<=.18)
  const side=w>260?130:w/4,top=h>170?70:h/4,bottom=h>170?100:h/4
  function visible(point,radius=0){
    const u=w/2+(point.x-x)*scale,v=h/2-(point.y-y)*scale
    const r=radius*scale
    assert.ok(Math.min(u,w-u)>=side+r-1e-7,'horizontal chart clearance')
    assert.ok(Math.min(v-top,h-bottom-v)>=r-1e-7,'vertical chart clearance')
  }
  visible(s)
  visible(s.goal,s.goal.radius)
  visible(draft.goal,draft.goal.radius)
  for(const point of [...draft.current.points,...draft.proposed.points])visible(point)
  const outer=s.battle.traffic.alternate
  for(const v of s.battle.convoy.members){
    if(Math.hypot(v.x-outer.x,v.y-outer.y)<=3000)visible(v)
  }
  return frame
}

test('both passage circles, the boat, tracks and nearby traffic fit the review chart',()=>{
  for(const [seed,outer,time] of [[1987,false,0],[118,true,644],[145,true,942],[48,false,0]]){
    const s=startEncounter(seed,outer,0,true,'crossing')
    for(let i=0;i<time;i++)step(s)
    if(seed===48)assert.ok(order(s,'waypoint',[-7400,-6200]))
    const draft=proposal(s)
    const before=structuredClone({s,draft})
    const pair=()=>pairFrame(s,s.battle.convoy.members[1],960,520)
    const oldPair=pair()
    const original=check(s,draft,960,520)
    for(const [w,h] of [[1280,720],[1920,900],[780,480],[460,650],[260,170]]){
      check(s,draft,w,h)
    }
    assert.deepEqual(check(s,draft,960,520),original)
    assert.deepEqual(pair(),oldPair)
    assert.deepEqual({s,draft},before)
  }
})

test('the 3000 m boundary includes a civilian exactly on it and excludes more distant ships',()=>{
  const s=startEncounter(118,true,0,true,'crossing')
  const draft=proposal(s)
  const outer=s.battle.traffic.alternate
  const member=s.battle.convoy.members[0]
  member.x=outer.x
  member.y=outer.y+3000
  const near=check(s,draft,980,500)
  member.y++
  const far=check(s,draft,980,500)
  assert.ok(far.scale>near.scale)
  member.y+=50000
  assert.deepEqual(check(s,draft,980,500),far)
})

test('the same saved crossing opens the same review after other previews',()=>{
  const s=startEncounter(118,true,0,true,'crossing')
  for(let i=0;i<644;i++)step(s)
  const inputs=[[0,'crossing',1]]
  const raw=encodeBattle(s,inputs)
  const frame=check(s,proposal(s),924,538)
  const other=startEncounter(145,false,0,true,'crossing')
  check(other,proposal(other),1280,720)
  assert.equal(encodeBattle(s,inputs),raw)
  const restored=decodeBattle(raw).state
  assert.deepEqual(check(restored,proposal(restored),924,538),frame)
})

test('both visible route ends influence framing, without using later forecast positions',()=>{
  const s=startEncounter(118,true,0,true,'crossing')
  const draft=proposal(s)
  draft.current.points=[{x:-15000,y:0,t:360}]
  draft.proposed.points=[{x:15000,y:0,t:360}]
  const frame=check(s,draft,980,580)
  draft.proposed.points.push({x:50000,y:0,t:365})
  assert.deepEqual(passageFrame(s,draft,980,580),frame)
})

test('patrol comparison reserves the Chart tools row above both exit circles',()=>{
  const s=startEncounter(118,true,0,true,'crossing')
  const draft=proposal(s)
  for(const [w,h,tools] of [[1080,900,130],[1560,1080,150]]){
    const frame=passageFrame(s,draft,w,h,tools)
    const y=p=>h/2-(p.y-frame.y)*frame.scale
    for(const gate of [s.goal,draft.goal]){
      const r=frame.scale*gate.radius
      assert.ok(y(gate)-r>=tools+36-1e-7)
      assert.ok(y(gate)+r<=h-100+1e-7)
    }
    assert.ok(y(s)<=h-100+1e-7)
  }
})
