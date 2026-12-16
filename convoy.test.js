import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newConvoy,moveConvoy,convoyEvent,convoyIncident} from './convoy.js'
import {startEncounter} from './planner.js'
import {step} from './sim.js'
import {encodeBattle,decodeBattle} from './single-check.js'

const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const obstacle=(v,d)=>({id:'civil',kind:'ship',x:v.x+Math.sin(v.heading*Math.PI/180)*d,y:v.y+Math.cos(v.heading*Math.PI/180)*d})

test('civilian convoy stays cohesive, clears banks and rejoins after temporary engine trouble',()=>{
  const total=Number(process.env.CONVOY_SEEDS||16)
  let min=Infinity,max=0,bank=Infinity,other=Infinity
  for(let seed=1;seed<=total;seed++){
    const s=startEncounter(seed,false,0,true,'ocean')
    s.battle.enemyAt=s.deadline+1
    const g=newConvoy(seed),jobs=g.members.map(()=>new Set())
    // Exclude the group itself if the scene now has convoy contacts.
    const traffic=s.contacts.filter(v=>(v.kind==='ship'||v.role==='Traffic')&&!g.members.some(m=>m.id===v.id))
    assert.ok(traffic.length>=3)
    assert.equal(new Set(g.members.map(v=>v.id)).size,3)
    while(!s.result){
      step(s)
      moveConvoy(g,s.time,traffic)
      for(const [i,v] of g.members.entries()){
        jobs[i].add(v.job)
        assert.ok(v.speed>=0&&v.speed<=12&&v.heading>=0&&v.heading<360)
        for(const p of traffic)other=Math.min(other,distance(v,p))
        for(const p of s.hazards)bank=Math.min(bank,distance(v,p)-p.radius)
        for(let j=0;j<i;j++){
          const d=distance(v,g.members[j])
          min=Math.min(min,d)
          max=Math.max(max,d)
        }
      }
    }
    assert.equal(s.time,s.deadline)
    assert.ok(jobs[0].has('Waiting')&&jobs[1].has('Engine trouble')&&jobs[2].has('Matching pace'))
    assert.ok(g.members.every(v=>v.job==='Under way'||v.job==='At anchor'))
  }
  assert.ok(min>400&&max<2400&&bank>250&&other>250,JSON.stringify({min,max,bank,other}))
})

test('static blocker yields, clears and rejoins without changing public input',()=>{
  const g=newConvoy(1987),lead=g.members[0],p=Object.freeze(obstacle(lead,360))
  for(let t=1;t<=100;t++){
    moveConvoy(g,t,[p])
    assert.ok(distance(lead,p)>200)
  }
  assert.equal(lead.job,'Yielding')
  assert.equal(lead.speed,0)
  const y=lead.y
  for(let t=101;t<=1300;t++)moveConvoy(g,t,[])
  assert.ok(lead.y>y+3000)
  assert.ok(g.members.every(v=>v.job==='Under way'))
})

test('seed, public traffic order and checkpoint restore give identical movements',()=>{
  const a=newConvoy(97),b=newConvoy(97)
  assert.deepEqual(a,b)
  assert.notDeepEqual(a,newConvoy(98))
  const traffic=[obstacle(a.members[0],360),obstacle(a.members[2],330)]
  let restored
  for(let t=1;t<=1320;t++){
    const visible=t<=85?traffic:[]
    moveConvoy(a,t,visible)
    moveConvoy(b,t,visible.slice().reverse())
    if(t===a.delay+15)restored=JSON.parse(JSON.stringify(b))
    else if(restored)moveConvoy(restored,t,visible)
    if(t%60===0){
      assert.deepEqual(a,b)
      if(restored)assert.deepEqual(a,restored)
    }
  }
})

test('a late blocker stops the leader before it can sail through the blockage',()=>{
  const g=newConvoy(1987),lead=g.members[0],p=Object.freeze(obstacle(lead,90))
  let closest=Infinity
  for(let t=1;t<=100;t++){
    moveConvoy(g,t,[p])
    closest=Math.min(closest,distance(lead,p))
  }
  assert.ok(closest>89.9,'closest separation '+closest+' m')
  assert.equal(lead.job,'Yielding')
  assert.equal(lead.speed,0)
  for(let t=101;t<=240;t++)moveConvoy(g,t)
  assert.ok(lead.y>p.y)
})

test('extended operation brings all three members to rest, without leaving stragglers waiting',()=>{
  for(const seed of [1,1987,4294967295]){
    const g=newConvoy(seed)
    for(let t=1;t<=2500;t++)moveConvoy(g,t)
    assert.deepEqual(g.members.map(v=>v.job),['At anchor','At anchor','At anchor'])
    const positions=g.members.map(({x,y})=>[x,y])
    for(let t=2501;t<=3000;t++)moveConvoy(g,t)
    assert.deepEqual(g.members.map(({x,y})=>[x,y]),positions)
  }
})

test('Bergen reports the delay and recovery once each, including across checkpoints',()=>{
  const inputs=[[0,'ocean',0]]
  let s=startEncounter(1987,false,0,true,'ocean')
  const delay='Bergen reports engine trouble.'
  const recovery='Bergen reports engine trouble cleared.'
  for(let t=1;t<=350;t++){
    step(s)
    const entries=s.log.filter(line=>line.startsWith('Bergen '))
    assert.deepEqual(entries,t<132?[]:t<333?[delay]:[recovery,delay])
    if(t===132||t===333){
      assert.equal(s.battle.report,t===132?delay:recovery)
      assert.equal(s.log[0],s.battle.report)
      assert.equal(s.battle.convoy.members[1].job,t===132?'Engine trouble':'Regrouping')
    }
    if([131,132,332,333].includes(t))s=decodeBattle(encodeBattle(s,inputs)).state
  }
})

test('coastal drill has no convoy announcements',()=>{
  const s=startEncounter(1987,false,0,true,true)
  while(!s.result)step(s)
  assert.ok(!s.log.some(line=>line.startsWith('Bergen ')))
})

test('convoy notices follow each seed schedule and are silent outside its boundaries',()=>{
  assert.equal(convoyEvent(undefined,132),'')
  for(let seed=1;seed<=256;seed++){
    const g=newConvoy(seed)
    for(const offset of [-1,0,1]){
      assert.equal(convoyEvent(g,g.delay+offset),offset?'':'Bergen reports engine trouble.')
      assert.equal(convoyEvent(g,g.delay+g.service+offset),offset?'':'Bergen reports engine trouble cleared.')
    }
  }
})

test('incident inspection follows the announced ship on coincident schedules',()=>{
  const g=newConvoy(7),time=g.delay
  g.arrivedAt=time
  assert.deepEqual(convoyIncident(g,time),{id:'G2',message:'Bergen reports engine trouble.'})
  g.port197=true
  assert.deepEqual(convoyIncident(g,time),{id:'G1',message:'Fjord reached the pilot station.'})
  g.shuttle207=true
  g.shuttle={stamp:time,message:'Puffin · Southbound.'}
  assert.deepEqual(convoyIncident(g,time),{id:'G3',message:convoyEvent(g,time)})
  assert.equal(convoyIncident(g,time+1),null)
})

test('a traffic yield at the cargo cutoff masks only the label of a closed berth',()=>{
  for(const held of [true,false]){
    const g=startEncounter(7,false,0,true,'ocean207-2','manual').battle.convoy
    g.berthHold=held
    const bergen=g.members[1]
    for(let t=1;t<149;t++)moveConvoy(g,t)
    for(const t of [149,150]){
      moveConvoy(g,t,[obstacle(bergen,100)])
      assert.equal(bergen.job,'Yielding')
      assert.equal(!!g.cargoPending,held&&t===150)
    }
  }
})
