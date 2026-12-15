import test from 'node:test'
import assert from 'node:assert/strict'
import {floorAt,keel} from './seabed.js'
import {newPressure,stepPressure,waterColumn} from './pressure.js'
import {startEncounter} from './planner.js'
import {forecast,step} from './sim.js'

test('world relief is repeatable, bounded and continuous across signed coordinates',()=>{
  let shallow=Infinity,deep=0
  for(let i=-64;i<=64;i++)for(let j=-64;j<=64;j++){
    const x=i*337.5,y=j*291.25
    const z=floorAt(x,y)
    assert.ok(z>=145&&z<=400)
    assert.equal(z,floorAt(x,y,[]))
    assert.ok(Math.abs(z-floorAt(x+.01,y-.01))<.05)
    shallow=Math.min(shallow,z)
    deep=Math.max(deep,z)
  }
  assert.ok(deep-shallow>100)
})

test('overlapping banks take the shallower bottom and merge continuously with open water',()=>{
  const a={x:-150,y:-100,radius:300,limit:65}
  const b={x:50,y:100,radius:600,limit:40}
  for(let x=-1600;x<=1600;x+=5){
    const floor=floorAt(x,0,[a,b])
    assert.equal(floor,floorAt(x,0,[b,a]))
    assert.equal(floor,Math.min(floorAt(x,0,[a]),floorAt(x,0,[b])))
    assert.ok(Math.abs(floorAt(x-.01,0,[a,b])-floor)<.05)
  }
  assert.equal(floorAt(0,0,[a,b]),b.limit+keel)
  assert.equal(floorAt(-1600,0,[a,b]),floorAt(-1600,0))
})

test('water column and physical stops agree across slopes, bank tops and deep basins',()=>{
  const hazards=[{x:-600,y:0,radius:400,limit:50,name:'Shelf'}]
  for(let x=-1800;x<=2000;x+=13)for(const depth of [40,85,135,180,210]){
    const s={x,y:0,hazards,depth,targetDepth:depth,speed:10,hull:100,battle:{pressure:newPressure()}}
    const floor=floorAt(x,0,hazards)
    stepPressure(s)
    const column=waterColumn(s)
    assert.equal(column.floor,floor)
    assert.equal(s.depth,Math.min(depth,floor-keel))
    assert.ok(column.clearance>=-1e-9)
    assert.ok(Math.abs(column.clearance-(floor-keel-s.depth))<1e-9)
    assert.ok(column.load>=0&&column.load<=1)
    assert.ok(s.hull>=0&&s.hull<=100)
  }
})

test('preview follows live drift after bottom contact without consuming hull or stress',()=>{
  for(const limit of [55,90,120])for(const speed of [0,12]){
    const s=startEncounter(1,false,0,true,'ocean158','manual')
    s.hazards=[{x:s.x,y:s.y,radius:800,limit,name:'Shelf'}]
    s.speed=s.targetSpeed=speed
    s.depth=limit-3
    s.targetDepth=145
    const before=structuredClone(s),track=[]
    const preview=forecast(s,false,(t,x,y)=>{track[t]={x,y}})
    assert.deepEqual(s,before)
    assert.ok(preview.warning)
    for(let t=1;t<=16;t++){
      step(s)
      assert.equal(s.time,t)
      assert.equal(s.depth,Math.min(limit,limit-3+t))
      assert.deepEqual(track[t],{x:s.x,y:s.y})
    }
    assert.ok(s.hull<before.hull)
  }
})

test('a pressure forecast accounts for losing speed as a fatigued hull crosses critical condition',()=>{
  const s=startEncounter(1,false,0,true,'ocean158','manual')
  s.hazards=[]
  s.hull=51
  s.depth=s.targetDepth=180
  s.speed=s.targetSpeed=18
  s.battle.pressure.load=1
  for(let x=-20000;x<=20000;x+=500){
    if(floorAt(x,0)>300){s.x=x;s.y=0;break}
  }
  assert.ok(waterColumn(s).clearance>100)
  const track=[],before=structuredClone(s)
  const {warning}=forecast(s,false,(t,x,y)=>{track[t]={x,y}})
  assert.deepEqual(s,before)
  assert.equal(warning.t,1)
  for(let t=1;t<=20;t++){
    step(s)
    assert.deepEqual(track[t],{x:s.x,y:s.y})
  }
  assert.ok(s.hull<50)
  assert.equal(s.speed,14)
})

test('the chart stops before a fatal grounding and cannot promise a later arrival',()=>{
  const s=startEncounter(1,false,0,true,'ocean158','manual')
  s.hull=.1
  s.depth=50
  s.targetDepth=100
  s.hazards=[{x:s.x,y:s.y,radius:900,limit:60,name:'Shelf'}]
  s.heading=s.targetHeading=90
  s.speed=s.targetSpeed=10
  s.goal={x:s.x+120,y:s.y,radius:30,name:'Mark'}
  const times=[]
  const {points,arrival,warning}=forecast(s,false,t=>times.push(t))
  assert.equal(warning.t,11)
  assert.deepEqual(times,Array.from({length:10},(_,i)=>i+1))
  assert.deepEqual(points.map(p=>p.t),[5,10])
  assert.equal(arrival,undefined)
  for(let t=1;t<=10;t++)step(s)
  assert.ok(s.hull>0)
  step(s)
  assert.equal(s.hull,0)
})

test('bow or stern reaches a bank first while a parallel keel remains clear',()=>{
  const hazards=[{x:0,y:0,radius:400,limit:50,name:'Shelf'}]
  const boat=heading=>({x:425,y:0,heading,hazards,speed:4,hull:100,
    depth:50.25,targetDepth:51,battle:{pressure:newPressure()}})
  for(const heading of [90,270]){
    const across=boat(heading)
    assert.ok(floorAt(across.x,across.y,hazards)>across.depth+keel)
    assert.equal(waterColumn(across).floor,50+keel)
    stepPressure(across)
    assert.equal(across.depth,50)
    assert.ok(across.hull<100)
  }
  for(const heading of [0,180]){
    const along=boat(heading)
    assert.ok(waterColumn(along).clearance>0)
    stepPressure(along)
    assert.equal(along.depth,50.25)
    assert.equal(along.hull,100)
  }
})
