import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order,forecast} from './sim.js'
import {full,setWater,validIntegrity} from './integrity.js'
import {floorAt} from './seabed.js'

function boat(){
  const s=startEncounter(1,false,0,true,'ocean159','manual')
  Object.assign(s,{x:0,y:0,hazards:[],heading:0,targetHeading:0,speed:0,targetSpeed:0})
  for(const flow of Object.values(s.battle.current))Object.assign(flow,{x:0,y:0})
  return s
}
function run(s,n){
  for(let i=0;i<n;i++){
    assert.ok(!s.result)
    step(s)
    assert.ok(validIntegrity(s.battle.own))
  }
}
function project(s){
  const track=[],before=structuredClone(s)
  forecast(s,false,(t,x,y)=>track.push([x,y]))
  assert.deepEqual(s,before)
  return track
}

test('a sustained dive opens a Helm leak mid-turn and changes the previewed track',()=>{
  const s=boat()
  for(let x=-20000;x<=20000;x+=500)if(floorAt(x,0)>300){s.x=x;break}
  assert.ok(floorAt(s.x,0)>300)
  s.depth=s.targetDepth=195
  s.speed=s.targetSpeed=4
  s.battle.pressure.load=1
  order(s,'heading',160)
  const track=project(s)
  for(let i=0;i<40;i++){
    run(s,1)
    assert.deepEqual(track[i],[s.x,s.y])
  }
  const m=s.battle.own
  assert.equal(m.helm,1)
  assert.ok(s.heading<80)
  assert.ok(m.water>0)
  assert.deepEqual(m.rooms,[0,m.water,0])
})

function scrape(heading){
  const s=boat()
  Object.assign(s,{x:425,heading,targetHeading:heading,depth:50,targetDepth:55,
    hazards:[{x:0,y:0,radius:400,limit:50,name:'Shelf'}]})
  run(s,24)
  assert.deepEqual(s.battle.own.rooms,[0,0,0])
  run(s,1)
  return s
}

test('stern contact limits power, pumping drains the leak and repair restores propulsion',()=>{
  const s=scrape(90),m=s.battle.own
  assert.deepEqual(m.rooms,[1,0,0])
  order(s,'depth',35)
  order(s,'speed',12)
  run(s,12)
  assert.equal(s.speed,5)
  assert.equal(m.drive,1)
  assert.ok(order(s,'pump'))
  assert.ok(order(s,'pumpFocus',0))
  run(s,8)
  assert.equal(s.speed,4)
  assert.equal(m.water,0)
  assert.equal(m.drive,1)
  order(s,'priority',0)
  order(s,'repair')
  assert.ok(!s.battle.pumping)
  run(s,59)
  assert.equal(m.drive,1)
  run(s,1)
  assert.equal(m.drive,0)
  assert.deepEqual(m.rooms,[0,0,0])
  order(s,'speed',12)
  run(s,24)
  assert.equal(s.speed,12)
})

test('bow contact locks trim until repair, then the shallower order takes effect',()=>{
  const s=scrape(270),m=s.battle.own
  assert.deepEqual(m.rooms,[0,0,1])
  order(s,'depth',35)
  run(s,4)
  assert.equal(s.depth,50)
  assert.equal(m.trim,1)
  order(s,'repair')
  run(s,60)
  assert.equal(m.trim,0)
  assert.equal(s.depth,50)
  run(s,15)
  assert.equal(s.depth,35)
})

test('fatal ingress truncates the forecast while pumping keeps the same boat afloat',()=>{
  const s=scrape(90),m=s.battle.own
  order(s,'depth',35)
  setWater(m,full-4)
  const pumped=structuredClone(s)
  assert.ok(order(pumped,'pump'))
  assert.equal(project(s).length,3)
  assert.ok(project(pumped).length>4)
  run(s,4)
  run(pumped,4)
  assert.equal(s.hull,0)
  assert.equal(pumped.battle.own.water,full-12)
  assert.ok(pumped.hull>0)
})

test('the final patch tick cannot save a bay that floods before sealing',()=>{
  for(const headroom of [1,2]){
    const s=scrape(90)
    order(s,'depth',35)
    s.battle.patch={key:'drive',remaining:1}
    setWater(s.battle.own,full-headroom)
    const track=project(s)
    assert.equal(track.length===0,headroom===1)
    run(s,1)
    assert.equal(!s.hull,headroom===1)
    if(headroom===2)assert.equal(s.battle.own.drive,0)
  }
})
