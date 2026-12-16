import test from 'node:test'
import assert from 'node:assert/strict'
import {civilianReport,recentActivity,trafficNotice} from './civilian-report.js'
import {startEncounter} from './planner.js'

import {chartCanvas} from './test-support/chart-canvas.js'
import {chart} from './chart.js'
import {step} from './sim.js'
import {encodeBattle,decodeBattle} from './single-check.js'

test('published convoy readings are formatted snapshots and leave the encounter unchanged',()=>{
  const s=startEncounter(1987,false,0,true,'ocean')
  const before=structuredClone(s)
  const report=civilianReport(s,'G1')
  assert.deepEqual(report,{
    id:'G1',name:'Fjord',kind:'Cargo liner',job:'Under way',
    speed:'9.0 kn',range:'11.64 km from Sable'
  })
  assert.equal(civilianReport(s,'G2').kind,'Cargo liner')
  assert.equal(civilianReport(s,'G3').kind,'Tug')
  assert.deepEqual(s,before)
  const first=s.battle.convoy.members[0]
  Object.assign(first,{x:s.x+300,y:s.y-400,speed:5.17,job:'Waiting'})
  assert.deepEqual(civilianReport(s,'G1'),{...report,job:'Holding back for convoy',speed:'5.2 kn',range:'0.50 km from Sable'})
  assert.equal(report.job,'Under way')
  assert.equal(first.job,'Waiting')
})

test('report ignores private schedules, future activity, contacts and other group members',()=>{
  const hidden=()=>assert.fail('read beyond current public readings')
  const visible={id:'G2',name:'Bergen',kind:'liner',speed:1,job:'Engine trouble',x:3000,y:4000}
  const members=[{id:'G1',get job(){return hidden()}},{...visible,get future(){return hidden()}}]
  const convoy={members,get delay(){return hidden()},get service(){return hidden()}}
  const s={x:0,y:0,battle:{convoy},get contacts(){return hidden()},get seed(){return hidden()}}
  assert.deepEqual(civilianReport(s,'G2'),{
    id:'G2',name:'Bergen',kind:'Cargo liner',job:'Engine trouble',speed:'1.0 kn',range:'5.00 km from Sable'
  })
  assert.equal(civilianReport(s,'C04'),null)
  assert.equal(civilianReport({battle:{}},'G2'),null)
  assert.equal(civilianReport(null,'G2'),null)
})

test('inspector shows only elapsed activity, newest first, without rewriting the original',()=>{
  const rows=[{time:0,job:'Under way'},{time:18,job:'Waiting'},{time:27,get job(){assert.fail('future activity')}}]
  const s={time:18,battle:{convoy:{history:{G1:rows}}}}
  assert.deepEqual(recentActivity(s,'G1'),[{time:18,job:'Holding back for convoy'},{time:0,job:'Under way'}])
  assert.deepEqual(recentActivity(s,'G2'),[])
  assert.equal(rows[1].job,'Waiting')
  assert.equal(rows[0].time,0)
})

for(const [mode,start] of [['crossing80',210],['crossing',241]])
test(mode+' 63 shows both delays, then retires only the elapsed traffic notice after replay',t=>{
  const state=startEncounter(63,true,0,true,mode)
  for(let n=0;n<332;n++)step(state)
  const canvas=chartCanvas(t)
  const map=chart(canvas,()=>{},()=>{})
  const labels=[]
  canvas.getContext().fillText=text=>labels.push(text)
  map.adjust('reset',state)
  map.draw(state,null,{points:[]},null)
  assert.ok(labels.includes('Fjord · Traffic delay'))
  assert.ok(labels.includes('Bergen · Engine trouble'))
  const notice={id:'G1',name:'Fjord',start,end:null}
  assert.deepEqual(trafficNotice(state.battle.convoy,state.time),notice)
  const restored=decodeBattle(encodeBattle(state,[[0,'crossing',1]])).state
  for(const s of [state,restored]){
    assert.deepEqual(trafficNotice(s.battle.convoy,s.time),notice)
    assert.deepEqual(recentActivity(s,'G1')[0],{time:start,job:'Yielding to traffic',duration:332-start})
    step(s)
    assert.equal(s.time,333)
    assert.deepEqual(recentActivity(s,'G1')[1],{time:start,job:'Yielded to traffic',duration:333-start})
    assert.equal(civilianReport(s,'G1').job,'Under way')
    assert.equal(civilianReport(s,'G2').job,'Engine trouble')
    assert.equal(civilianReport(s,'G3').job,'Matching Bergen’s pace')
    labels.length=0
    map.draw(s,null,{points:[]},null)
    assert.equal(labels.includes('Fjord · Traffic delay'),false)
    assert.ok(labels.includes('Bergen · Engine trouble'))
    for(let n=0;n<30;n++){
      assert.deepEqual(trafficNotice(s.battle.convoy,s.time),{...notice,end:333})
      step(s)
    }
    assert.equal(trafficNotice(s.battle.convoy,s.time),null)
  }
})

test('a second ship yielding takes priority over an earlier release and future jobs remain private',()=>{
  const members=[{id:'A',name:'One'},{id:'B',name:'Two'}]
  const history={A:[{time:1,job:'Yielding'},{time:5,job:'Waiting'}],
    B:[{time:6,job:'Yielding'},{time:9,get job(){assert.fail('future job')}}]}
  const group={members,history}
  assert.equal(trafficNotice(group,0),null)
  assert.equal(trafficNotice(group,4).end,null)
  assert.equal(trafficNotice(group,5).end,5)
  assert.deepEqual(trafficNotice(group,6),{...members[1],start:6,end:null})
})

for(const [mode,seed,job,start,end] of [
  ['ocean197-0',5,'Port hold',60,181],
  ['ocean',1987,'Engine trouble',132,333]
])test(job+' elapsed time survives reload and stops growing on release',()=>{
  const manual=mode!=='ocean'?['manual']:[]
  const live=startEncounter(seed,false,0,true,mode,...manual)
  for(let i=0;i<start+10;i++)step(live)
  const restored=decodeBattle(encodeBattle(live,[[0,mode,0,...manual]])).state
  for(const s of [live,restored]){
    assert.deepEqual(recentActivity(s,'G2')[0],{time:start,job,duration:10})
    for(let i=start+10;i<end+5;i++)step(s)
    assert.deepEqual(recentActivity(s,'G2')[1],{time:start,job,duration:end-start})
  }
})

test('separate public engine trouble intervals exclude time yielding to traffic',()=>{
  const G2=[{time:1,job:'Engine trouble'},{time:6,job:'Yielding'},{time:9,job:'Engine trouble'},
    {time:18,get job(){assert.fail('future job')}}]
  const s={time:10,battle:{convoy:{history:{G2}}}}
  assert.deepEqual(recentActivity(s,'G2'),[
    {time:9,job:'Engine trouble',duration:1},
    {time:6,job:'Yielded to traffic',duration:3},
    {time:1,job:'Engine trouble',duration:5}
  ])
})
