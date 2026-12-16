import {test} from 'node:test'
import assert from 'node:assert/strict'
import {create,nextPatrol,order,step} from './sim.js'
import {schedule} from './operations.js'
import {savePatrol,loadPatrol} from './save.js'

const prior={seed:1987,time:2400,hull:75,repairs:1,rescued:0,result:'win'}
function run(s,until=()=>false) {
  while(!s.result && !until()) step(s)
}
function leg(s) {
  const phase=s.phase
  order(s,'heading',Math.atan2(s.goal.x-s.x,s.goal.y-s.y)*180/Math.PI)
  order(s,'speed',20)
  order(s,'depth',20)
  if(phase!=='escort'){
    run(s,()=>Math.hypot(s.x-s.goal.x,s.y-s.goal.y)<=1100)
    order(s,'speed',10)
  }
  run(s,()=>s.phase!==phase)
}

test('Sound Passage carries hull and stores or exchanges 120 seconds for a refit',()=>{
  const rush=nextPatrol(prior,'rush')
  const yard=nextPatrol(prior,'yard')
  assert.deepEqual([rush.hull,rush.repairs],[75,1])
  assert.deepEqual([yard.hull,yard.repairs],[100,3])
  for(let i=0;i<2;i++) assert.equal(rush.operation.gates[i].by-yard.operation.gates[i].by,120)
  const swift=nextPatrol({...prior,time:1800},'rush')
  assert.equal(swift.goal.by-rush.goal.by,100)
  assert.throws(()=>nextPatrol({...prior,result:'loss'},'yard'))
  assert.throws(()=>nextPatrol({...rush,result:'win'},'rush'))
})

test('both refits meet a moving Orla on varied routes using one bearing per leg',()=>{
  for (const seed of [1987,1,27,102,212,555,1988,2025,12345,77777,987654,677891]){
    for(const refit of ['yard','rush']){
      const s=nextPatrol({...prior,seed,time:2699},refit)
      leg(s)
      leg(s)
      assert.equal(s.phase,'escort')
      const copy=JSON.parse(JSON.stringify(s))
      leg(s)
      leg(copy)
      assert.deepEqual(s,copy)
      assert.equal(s.result,'win',seed)
      assert.equal(s.hull,refit==='rush'?75:100)
    }
  }
})

test('the rescued pilot removes 15 seconds from each marking window',()=>{
  const alone=nextPatrol(prior,'yard')
  const aided=nextPatrol({...prior,rescued:6},'yard')
  leg(alone)
  leg(aided)
  assert.equal(alone.time-aided.time,15)
  assert.equal(aided.operation.hold,45)
  assert.equal(aided.phase,'east')
})

test('excess speed gives no credit and Orla reaches West on schedule',()=>{
  const s=nextPatrol(prior,'rush')
  order(s,'depth',20)
  run(s)
  assert.equal(s.time,s.goal.by)
  assert.equal(s.progress,0)
  assert.equal(s.operation.ferryLeg,1)
  assert.match(s.reason,/West buoy/)
  const orla=s.world.vessels[1]
  assert.equal(orla.x,s.goal.x)
  assert.equal(orla.y,s.goal.y)
})

test('ferry turns independently at West and closes East without a second mark',()=>{
  const s=nextPatrol(prior,'yard')
  leg(s)
  order(s,'speed',0)
  run(s)
  assert.equal(s.time,s.goal.by)
  assert.equal(s.operation.ferryLeg,2)
  assert.match(s.reason,/East buoy/)
})

test('buoy success does not complete the escort',()=>{
  const s=nextPatrol(prior,'rush')
  leg(s)
  leg(s)
  order(s,'depth',30)
  order(s,'speed',0)
  run(s)
  assert.equal(s.time,s.deadline)
  assert.match(s.reason,/escort window/)
})

test('West schedule warns for every remaining tick of a tied or late check',()=>{
  const arrival=create(1746340732)
  Object.assign(arrival,{x:2500,y:-1000,time:1980,phase:'escape',hull:63.75,repairs:1,
    goal:{x:2500,y:-1000,radius:700,name:'Rendezvous'}})
  step(arrival)
  assert.equal(arrival.result,'win')
  for(const refit of ['yard','rush'])for(const rescued of [0,6])for(const offset of [-1,0,1]){
    const wait=(refit==='yard'?247:367)+(rescued?15:0)+offset
    const s=nextPatrol({...arrival,rescued},refit)
    const west=s.goal
    order(s,'depth',20)
    order(s,'speed',0)
    run(s,()=>s.time===wait)
    order(s,'heading',Math.atan2(west.x-s.x,west.y-s.y)*180/Math.PI)
    order(s,'speed',20)
    run(s,()=>Math.hypot(west.x-s.x,west.y-s.y)<=1100)
    order(s,'speed',10)
    run(s,()=>s.operation.seconds===1)
    const data=new Map()
    const storage={getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)}
    assert.ok(savePatrol(s,storage))
    const before=storage.getItem('abyss.1')
    const restored=loadPatrol(storage).state
    assert.deepEqual(schedule(restored,0),schedule(s,0))
    let samples=0
    while(!s.result&&s.phase==='west'){
      const advice=schedule(s,0)
      assert.equal(advice.urgent,offset>=0,`${refit} wait ${wait} · ${s.time}`)
      assert.equal(advice.text.startsWith('Too late'),offset>=0)
      samples++
      step(s)
      step(restored)
    }
    assert.deepEqual(restored,s)
    assert.equal(storage.getItem('abyss.1'),before)
    assert.equal(samples,s.operation.hold-1-Math.max(offset,0))
    if(offset===-1){
      assert.equal(s.phase,'east')
      assert.equal(s.time,west.by-1)
    }else{
      assert.equal(s.result,'loss')
      assert.match(s.reason,/West buoy/)
      assert.equal(s.time,west.by)
      assert.equal(s.operation.seconds,s.operation.hold-1-offset)
    }
  }
})

test('travel can earn credit on entry, but a stopped boat inside also needs a spare second',()=>{
  const s=nextPatrol(prior,'rush')
  s.time=s.goal.by-s.operation.hold-1
  assert.equal(schedule(s,1).urgent,false)
  assert.equal(schedule(s,2).urgent,true)
  s.time++
  assert.equal(schedule(s,null).urgent,false)
  Object.assign(s,{x:s.goal.x,y:s.goal.y,speed:0})
  assert.equal(schedule(s,null).urgent,true)
})
