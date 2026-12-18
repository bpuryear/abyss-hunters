import test from 'node:test'
import assert from 'node:assert/strict'
import {moss,until} from './test-support/moss.js'
import {saveWar,loadCaptain} from './captain-save.js'
import {comparePassages,passageMarkup} from './passage-review.js'
import {order} from './sim.js'
import {laneReadout} from './watch-line.js'
import {watchView} from './watch-view.js'

function blocked(s,key='main'){
  const before=structuredClone(s)
  const view=watchView(s)
  assert.equal(view.battle.sweep,null)
  assert.ok(!view.contacts.some(v=>v.id==='C06'))
  const lane=laneReadout(view,key)
  const east=key==='main'
  assert.deepEqual(lane,{title:east?'East exit':'West exit',closed:true,text:'Blocked · Clearance unknown'})
  const routes=comparePassages(s)
  const selected=s.battle.traffic.diverted?'alternate':'main'
  const [held,other]=selected===key?[routes.current,routes.alternate]:[routes.alternate,routes.current]
  assert.deepEqual(held.lane,lane)
  assert.equal(other.lane.title,east?'West exit':'East exit')
  assert.ok(!other.lane.closed)
  assert.ok(held.schedule.unknown)
  assert.deepEqual(held.schedule.windows,[])
  assert.equal(held.finish,undefined)
  const html=passageMarkup(s,routes)
  assert.match(html,/Blocked · Clearance unknown/)
  assert.doesNotMatch(html,/Possible finish|Estimated finish|22:33|Tern|C06|22:57|45:51/)
  if(east)assert.doesNotMatch(html,/Traffic clear now/)
  else assert.match(html,/Traffic clear now/)
  assert.deepEqual(s,before)
  return held.entry
}

function reloadHold(s,inputs){
  const hidden=structuredClone(s)
  hidden.battle.sweep.clear+=45
  hidden.contacts.find(v=>v.id==='C06').x+=1000
  assert.deepEqual(watchView(hidden),watchView(s))
  assert.equal(passageMarkup(hidden,comparePassages(hidden)),passageMarkup(s,comparePassages(s)))

  let raw=null
  const storage={getItem:()=>raw,setItem:(_,value)=>raw=value}
  assert.ok(saveWar({version:2,name:'Moss',seed:7},[],s,inputs,null,storage).ok)
  const {journal,replay:{state:restored}}=loadCaptain(storage)
  const [version]=JSON.parse(journal[0].log)
  if(s.battle.passage)assert.ok(version>=106)
  else assert.equal(version,105)
  assert.deepEqual(restored,s)
  return restored
}

test('Moss · pre-106 East hold survives save, switching and arrival',()=>{
  const {s,inputs}=moss(true,{legacy:true})
  assert.ok(s.log.includes('Unidentified vessel inbound · East exit.'))
  until(s,1207)
  assert.ok(!laneReadout(s,'main').closed)
  assert.equal(comparePassages(s).current.finish,1353)
  until(s,1208)
  assert.equal(s.log[0],'Unidentified vessel holds East exit.')
  assert.equal(blocked(s),'21:04')
  const restored=reloadHold(s,inputs)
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

test('Moss · West clearance stays unknown through save and exit switches',()=>{
  const {s,inputs}=moss(true,{west:true})
  until(s,2604)
  assert.match(laneReadout(s,'alternate').text,/^Clear now/)
  until(s,2605)
  assert.equal(s.log[0],'Unidentified vessel holds West exit.')
  blocked(s,'alternate')
  const restored=reloadHold(s,inputs)
  blocked(restored,'alternate')
  assert.ok(order(restored,'selectExit'))
  assert.equal(comparePassages(restored).current.lane.title,'East exit')
  blocked(restored,'alternate')
  assert.ok(order(restored,'selectExit'))
  assert.equal(comparePassages(restored).current.lane.title,'West exit')
  blocked(restored,'alternate')
  assert.deepEqual([restored.time,restored.heading,restored.speed,restored.depth,restored.goal.hold],[2605,20,9,38,210])
  until(restored,2750)
  blocked(restored,'alternate')
  until(restored,2751)
  assert.equal(restored.log[0],'Unidentified vessel off station · West exit.')
  assert.match(comparePassages(restored).current.lane.text,/^Clear now/)
})

test('Moss · without launching, the clear East estimate matches the completed hold',()=>{
  const {s}=moss(false)
  until(s,1208)
  const routes=comparePassages(s)
  assert.equal(routes.current.entry,'21:04')
  assert.equal(routes.current.finish,1353)
  assert.match(passageMarkup(s,routes),/Estimated finish 06:22:33 UTC/)
  until(s,routes.current.finish)
  assert.equal(s.result,'win')
})
