import test from 'node:test'
import assert from 'node:assert/strict'
import {moss,until} from './test-support/moss.js'
import {saveWar,loadCaptain} from './captain-save.js'
import {comparePassages,passageMarkup} from './passage-review.js'
import {order} from './sim.js'
import {laneReadout} from './watch-line.js'
import {watchView} from './watch-view.js'

function blocked(s){
  const before=structuredClone(s)
  const view=watchView(s)
  assert.equal(view.battle.sweep,null)
  assert.ok(!view.contacts.some(v=>v.id==='C06'))
  const lane=laneReadout(view,'main')
  assert.deepEqual(lane,{title:'East exit',closed:true,text:'Blocked · Clearance unknown'})
  const routes=comparePassages(s)
  const east=s.battle.traffic.diverted?routes.alternate:routes.current
  assert.deepEqual(east.lane,lane)
  assert.ok(east.schedule.unknown)
  assert.deepEqual(east.schedule.windows,[])
  assert.equal(east.finish,undefined)
  const html=passageMarkup(s,routes)
  assert.match(html,/Blocked · Clearance unknown/)
  assert.doesNotMatch(html,/Traffic clear now|Possible finish|22:33|Tern|C06|22:57|06:22:57/)
  assert.deepEqual(s,before)
  return east.entry
}

test('Moss · only the public hold blocks East, through save, switching and arrival',()=>{
  const {s,inputs}=moss(true)
  assert.ok(s.log.includes('Unidentified vessel inbound · East exit.'))
  until(s,1207)
  assert.ok(!laneReadout(s,'main').closed)
  assert.equal(comparePassages(s).current.finish,1353)
  until(s,1208)
  assert.equal(s.log[0],'Unidentified vessel holds East exit.')
  assert.equal(blocked(s),'21:04')
  const hidden=structuredClone(s)
  hidden.battle.sweep.clear+=45
  hidden.contacts.find(v=>v.id==='C06').x+=1000
  assert.deepEqual(watchView(hidden),watchView(s))
  assert.equal(passageMarkup(hidden,comparePassages(hidden)),passageMarkup(s,comparePassages(s)))

  let raw=null
  const storage={getItem:()=>raw,setItem:(_,value)=>raw=value}
  assert.ok(saveWar({version:2,name:'Moss',seed:7},[],s,inputs,null,storage).ok)
  const restored=loadCaptain(storage).replay.state
  assert.deepEqual(restored,s)
  assert.equal(blocked(restored),'21:04')
  assert.ok(order(restored,'selectExit'))
  const west=comparePassages(restored).current
  assert.equal(west.lane.title,'West exit')
  assert.ok(!west.lane.closed)
  blocked(restored)
  assert.ok(order(restored,'selectExit'))
  assert.equal(blocked(restored),'21:04')
  assert.deepEqual([restored.time,restored.heading,restored.speed,restored.depth,restored.goal.hold],[1208,20,9,38,90])

  for(const time of [1264,1376]){
    until(restored,time)
    assert.equal(blocked(restored),'On station')
    assert.equal(restored.battle.plan.seconds,0)
  }
  until(restored,1377)
  assert.equal(restored.log[0],'Unidentified vessel off station · East exit.')
  assert.equal(restored.battle.plan.seconds,1)
  assert.ok(!laneReadout(restored,'main').closed)
  assert.match(passageMarkup(restored,comparePassages(restored)),/Traffic clear now/)
})

test('Moss · without launching, the clear East estimate matches the completed hold',()=>{
  const {s}=moss(false)
  until(s,1208)
  const routes=comparePassages(s)
  assert.equal(routes.current.entry,'21:04')
  assert.equal(routes.current.finish,1353)
  assert.match(passageMarkup(s,routes),/Possible finish 22:33/)
  until(s,routes.current.finish)
  assert.equal(s.result,'win')
})
