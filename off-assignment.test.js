import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol,startWarPatrol} from './captain-patrol.js'
import {saveWar,loadCaptain} from './captain-save.js'
import {careerTask} from './captain-watch.js'
import {watchView} from './watch-view.js'
import {availableOrders,displacement,warReport} from './war-patrol.js'
import {available} from './breakwater.js'
import {record} from './single-check.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

const career={version:2,name:'Clarke',seed:7}

function patrol(mission){
  const s=startCareerPatrol(mission,false,career.seed)
  const inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value=null){
    record(inputs,s,key,value)
    if(key==='select')s.battle.selected=value
    else assert.notEqual(order(s,key,value),false,key)
  }
  function wait(seconds){
    while(seconds-->0&&!s.result){
      step(s)
      if(!s.result)respond(s)
    }
  }
  function listen(){
    issue('survey','Sonar')
    wait(12)
  }
  return {s,inputs,issue,wait,listen}
}

for(const mission of ['wolf','raider','sweep']){
  test(mission+' permits only live reports of Petrel and Kelda with compatible rounds',()=>{
    const {s,wait,listen}=patrol(mission)
    const b=s.battle
    const eligible=kind=>s.contacts.filter(v=>available(s,v,kind)).map(v=>v.id)
    assert.deepEqual(eligible('single'),[])
    listen()
    assert.deepEqual(eligible('single'),['C05'])
    for(let i=0;i<3;i++)listen()
    assert.deepEqual(eligible('single'),['C04','C05'])
    assert.deepEqual(eligible('heavy'),['C04','C05'])
    assert.deepEqual(eligible('vls'),['C05'])
    assert.deepEqual(eligible('invalid'),[])
    b.career.heavySpent=true
    b.vlsSpent=true
    assert.deepEqual(eligible('heavy'),[])
    assert.deepEqual(eligible('vls'),[])
    wait(b.reportUntil.C05-s.time)
    assert.deepEqual(eligible('single'),['C04'])
    b.ammo=0
    assert.deepEqual(eligible('single'),[])
  })
}

test('Kelda counts toward patrol tonnage while Hunt Petrel stays open through reload and return',()=>{
  const {s,inputs,issue,wait,listen}=patrol('wolf')
  listen()
  issue('select','C05')
  for(let i=0;i<2;i++){
    issue('prepare','single')
    wait(4)
    issue('fire')
    wait(36)
  }
  let raw=null
  const storage={getItem:()=>raw,setItem:(_,data)=>raw=data}
  function restore(){
    assert.ok(saveWar(career,[],s,inputs,raw,storage).ok)
    return loadCaptain(storage)
  }
  const restored=restore().replay.state
  assert.deepEqual(restored,s)
  assert.equal(restored.battle.secured,undefined)
  assert.equal(careerTask(watchView(restored)).task,'Sink Petrel')
  assert.deepEqual(warReport(restored).sunk,['C05'])
  issue('guide')
  wait(2000)
  assert.equal(s.result,'win')
  const port=restore()
  assert.deepEqual(port.reports,[warReport(s)])
  const [first]=port.reports
  assert.equal(first.mission,'wolf')
  assert.equal(displacement(first.sunk),8400)
  assert.deepEqual(availableOrders(first.sunk,first),['wolf','sweep'])
  assert.throws(()=>startWarPatrol(port,'raider'),/Orders unavailable/)
  const next=startWarPatrol(port,'wolf')
  assert.equal(next.battle.ammo,4)
  assert.equal(next.contacts.some(v=>v.id==='C05'),false)
  assert.equal(careerTask(watchView(next)).task,'Sink Petrel')
})

test('named orders require the assigned sinking even after a secondary success',()=>{
  const {s,issue,wait,listen}=patrol('raider')
  for(let i=0;i<4;i++)listen()
  issue('select','C04')
  issue('prepare','heavy')
  wait(24)
  issue('fire')
  wait(36)
  assert.equal(s.battle.secured,undefined)
  assert.equal(careerTask(s).task,'Sink Kelda')
  assert.ok(!s.log.some(line=>line.includes('Withdraw via')))
  assert.equal(displacement(warReport(s).sunk),3200)
  issue('select','C05')
  for(let i=0;i<2;i++){
    issue('prepare','single')
    wait(4)
    issue('fire')
    wait(36)
  }
  assert.equal(s.battle.secured,s.time)
  assert.equal(displacement(warReport(s).sunk),11600)
  assert.match(careerTask(s).task,/Petrel and Kelda sunk/)
  assert.equal(order(s,'prepare','single'),false)
})

test('a pre-service patrol retains its original named target restriction',()=>{
  const {s,listen}=patrol('wolf')
  s.battle.career.legacyStores=true
  for(let i=0;i<4;i++)listen()
  assert.equal(s.battle.seen164.C05,true)
  assert.deepEqual(s.contacts.filter(v=>available(s,v)).map(v=>v.id),['C04'])
})
