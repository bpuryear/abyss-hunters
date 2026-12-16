import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {forecast,order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {record,encodeBattle,decodeBattle} from './single-check.js'
import {speedLimit} from './speed-limit.js'
import {waterPreview,damageSheet} from './damage-sheet.js'
import {comparePassages,passageMarkup} from './passage-review.js'

function tick(s){
  step(s)
  respond(s)
  assert.ok(!s.result)
}

function launch(){
  const mode='ocean207-2'
  const s=startEncounter(1987,false,0,true,mode,'manual')
  s.battle.wake.automatic=true
  return s
}

// Replay the same grounding and delayed repair as flood-replay.test.js.
function sealed(){
  const s=launch(),inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value){
    const accepted=order(s,key,value)
    if(['drain','pump','pumpFocus'].includes(key))assert.ok(accepted)
    record(inputs,s,key,value)
    if(key==='repair')respond(s)
  }
  function restart(){
    const saved=decodeBattle(encodeBattle(s,inputs))
    assert.deepEqual(saved.inputs,inputs)
    assert.deepEqual(saved.state,s)
    return saved.state
  }
  issue('depth',220)
  while(s.time<87)tick(s)
  issue('depth',38)
  issue('speed',0)
  while(s.time<660)tick(s)
  issue('repair')
  while(s.time<720)tick(s)
  assert.equal(s.battle.own.water,334)
  issue('speed',23)
  return {s,issue,restart}
}

function sample(s){
  return {x:s.x,y:s.y,speed:s.speed,target:s.targetSpeed,limit:speedLimit(s),
    water:s.battle.own.water,rooms:s.battle.own.rooms.slice(),pumping:s.battle.pumping,
    focus:s.battle.pumpFocus,kits:s.repairs}
}

test('forecast and replay release sealed pumps on the last partial draw and recover speed',()=>{
  const {s,issue,restart}=sealed()
  const kits=s.repairs
  issue('drain')
  issue('pumpFocus',1)
  const before=structuredClone(s),predicted=[]
  forecast(s,false,undefined,undefined,undefined,(t,boat)=>{predicted[t]=sample(boat)},86)
  assert.deepEqual(s,before)
  for(let t=1;t<=47;t++)tickAndCompare(t)
  assert.equal(s.battle.own.water,5)
  assert.equal(s.battle.pumpFocus,1)
  assert.equal(s.speed,4)
  const restored=restart()
  for(let t=48;t<=86;t++){
    tickAndCompare(t)
    tick(restored)
    assert.deepEqual(restored,s)
  }
  assert.deepEqual(s.battle.own.rooms,[0,0,0])
  assert.equal(s.speed,23)
  restart()

  function tickAndCompare(t){
    tick(s)
    assert.deepEqual(sample(s),predicted[t],'forecast second '+t)
    assert.equal(s.battle.own.water,Math.max(0,334-7*t))
    assert.equal(s.targetSpeed,23)
    assert.equal(s.repairs,kits)
    if(t<48)assert.deepEqual(speedLimit(s),{cause:'Pump',max:4})
    else{
      assert.equal(s.battle.pumping,undefined)
      assert.equal(s.battle.pumpFocus,undefined)
      assert.deepEqual(speedLimit(s),{cause:'',max:28})
    }
  }
})

test('early stop restores the water limit and passive drainage across reload',()=>{
  const {s,issue,restart}=sealed()
  assert.equal(order(s,'pump'),false)
  issue('drain')
  issue('pumpFocus',2)
  assert.equal(order(s,'drain'),false)
  assert.equal(s.battle.pumpFocus,2)
  tick(s)
  issue('pump')
  assert.equal(s.battle.pumpFocus,undefined)
  assert.deepEqual(speedLimit(s),{cause:'Water',max:6})
  const restored=restart()
  tick(restored)
  tick(s)
  assert.deepEqual(restored,s)
  assert.equal(s.battle.own.water,323)
  assert.equal(s.targetSpeed,23)
  issue('drain')
  tick(s)
  assert.equal(s.battle.own.water,316)
})

test('auxiliary pumping requires a wet sealed single battle with strain and free crew',()=>{
  const s=launch()
  assert.equal(order(s,'drain'),false)
  s.repairs=0
  Object.assign(s.battle.own,{water:5,rooms:[0,5,0]})
  for(const change of [
    boat=>{boat.single=false},
    boat=>{boat.battle.strain=false},
    boat=>{boat.repairing=1},
    boat=>{boat.battle.patch={remaining:1}},
    boat=>{boat.battle.own.drive=1}
  ]){
    const boat=structuredClone(s)
    change(boat)
    const before=structuredClone(boat)
    assert.equal(order(boat,'drain'),false)
    assert.deepEqual(boat,before)
  }
  assert.ok(order(s,'drain'))
  tick(s)
  assert.equal(s.battle.own.water,0)
  assert.equal(s.repairs,0)
})

test('a new leak keeps pumps running even after the last water drains',()=>{
  const s=launch()
  s.repairs=0
  Object.assign(s.battle.own,{water:5,rooms:[0,5,0]})
  assert.ok(order(s,'drain'))
  s.battle.own.drive=1
  assert.ok(order(s,'pumpFocus',1))
  for(let i=0;i<3;i++)tick(s)
  assert.equal(s.battle.own.water,0)
  assert.ok(s.battle.pumping)
  assert.equal(s.battle.pumpFocus,1)
  assert.ok(order(s,'pump'))
  assert.ok(order(s,'pump'))
  assert.equal(s.repairs,0)
})

test('the damage comparison matches distance travelled and water on both live branches',()=>{
  const {s}=sealed()
  while(s.time<735)tick(s)
  const before=structuredClone(s)
  const sheet=damageSheet(s)
  assert.match(sheet,/5% water · Travel 492 m/)
  assert.match(sheet,/Dry at 12:55 · Travel 203 m/)
  for(const action of [undefined,'pump']){
    const plan=waterPreview(s,action)
    const live=structuredClone(s)
    if(action)assert.ok(order(live,'drain'))
    let distance=0,dryAt
    for(let i=0;i<60;i++){
      const {x,y}=live
      tick(live)
      distance+=Math.hypot(live.x-x,live.y-y)
      if(!live.battle.own.water)dryAt??=live.time
    }
    assert.equal(plan.dryAt,dryAt)
    assert.equal(plan.travelled,distance)
    assert.deepEqual(plan.own,live.battle.own)
    assert.deepEqual(plan.limit,speedLimit(live))
  }
  assert.deepEqual(s,before)
})

test('support clearing the final water releases the cap on the same second',()=>{
  const s=launch(),b=s.battle
  b.lastOwn=0
  Object.assign(b.own,{water:40,rooms:[40,0,0]})
  b.support.active=1
  b.support.progress[1]=14
  assert.ok(order(s,'drain'))
  assert.ok(order(s,'pumpFocus',0))
  const preview=waterPreview(s,undefined,undefined,1)
  tick(s)
  assert.equal(preview.dryAt,s.time)
  assert.equal(b.own.water,0)
  assert.equal(b.pumping,undefined)
  assert.equal(b.pumpFocus,undefined)
  assert.deepEqual(preview.limit,speedLimit(s))
  assert.equal(s.log.filter(line=>line.includes('Compartments dry')).length,1)
})

test('Compare exits previews each drain choice without issuing orders',()=>{
  const {s}=sealed()
  while(s.time<735)tick(s)
  for(const active of [false,true]){
    if(active)assert.ok(order(s,'drain'))
    const before=structuredClone(s)
    const review=comparePassages(s)
    const html=passageMarkup(s,review)
    assert.deepEqual(s,before)
    assert.deepEqual(review.crew.map(row=>[row.label,row.water]),active?
      [['Pumping','0%'],['Stop pumps','5%']]:[['Passive','5%'],['Drain faster','0%']])
    assert.match(html,/Pumps stop when dry. No kit needed/)
    assert.doesNotMatch(html,/Repair uses 1 kit/)
  }
})

test('drainage trades an earlier dry boat for a later return on the same course',()=>{
  const {s}=sealed()
  while(s.time<735)tick(s)
  order(s,'heading',18)
  order(s,'speed',16)
  const {crew}=comparePassages(s)
  for(const [i,finish] of [1581,1610].entries()){
    const run=structuredClone(s)
    if(i)order(run,'drain')
    let dry,entry
    while(!run.result&&run.time<=finish){
      step(run)
      respond(run)
      if(!run.battle.own.water)dry??=run.time
      if(run.battle.plan.seconds)entry??=run.time
    }
    assert.equal(dry,i?775:804)
    assert.equal(entry,finish-11)
    assert.equal(crew[i].entry,i?'26:39':'26:10')
    assert.equal(run.time,crew[i].finish)
    assert.equal(run.time,finish)
    assert.equal(run.reason,'Sable cleared East exit. Assignment missed.')
  }
})

test('North Atlantic trim recovery keeps passive drainage for old rejected pump inputs',()=>{
  const s=startEncounter(1987,false,0,true,'ocean199-0','manual')
  const b=s.battle
  s.hull=75
  Object.assign(b.own,{trim:1,water:500,rooms:[200,150,150]})
  order(s,'repair')
  for(let i=0;i<60;i++)tick(s)
  assert.equal(b.own.water,260)
  assert.equal(b.own.trim,0)
  assert.equal(order(s,'pump'),false)
  const passive=structuredClone(s)
  assert.ok(order(s,'drain'))
  for(let i=0;i<38;i++){tick(s);tick(passive)}
  assert.equal(b.own.water,0)
  assert.equal(passive.battle.own.water,108)
  assert.equal(b.pumping,undefined)
  assert.equal(s.targetSpeed,0)
  assert.equal(s.repairs,passive.repairs)
})
