import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {record} from './single-check.js'
import {campaignStamp} from './captain-calendar.js'
import {saveWar,loadCaptain} from './captain-save.js'
import {availableOrders,displacement,tourOver} from './war-patrol.js'

const career={version:2,name:'Clarke',seed:7}
function command(){
  let raw=null
  const storage={getItem:()=>raw,setItem:(_,data)=>raw=data}
  function patrol(mission,id,shots,prior={journal:[],reports:[],raw:null},kind='single'){
    const sunk=prior.reports.flatMap(r=>r.sunk)
    const s=startCareerPatrol(mission,!!prior.reports.length,7,false,false,false,false,sunk,prior.reports.some(r=>r.heavySpent))
    const inputs=[[0,'ocean207-2',0,'manual']]
    function issue(key,value=null){
      record(inputs,s,key,value)
      if(key==='select')s.battle.selected=value
      else order(s,key,value)
    }
    function wait(n){
      while(n--&&!s.result){
        step(s)
        if(!s.result)respond(s)
      }
    }
    assert.ok(campaignStamp(s).startsWith(prior.reports.length?'19 June':'18 June'))
    for(const loss of sunk)assert.ok(!s.contacts.some(v=>v.id===loss))
    const checkpoint=saveWar(career,prior.journal,s,inputs,prior.raw,storage)
    assert.ok(checkpoint.ok)
    assert.equal(loadCaptain(storage).replay.state.battle.career.mission,mission)
    if(shots){
      for(let i=0;i<4&&!s.battle.seen164[id];i++){
        issue('survey','Sonar')
        wait(12)
      }
      issue('select',id)
      if(prior.reports.some(r=>r.heavySpent))assert.equal(order(s,'prepare','heavy'),false)
      for(let i=0;i<shots;i++){
        issue('prepare',kind)
        wait(kind==='heavy'?24:4)
        issue('fire')
        wait(36)
      }
    }
    if(shots===1&&kind==='single'){wait(54);issue('patch');respond(s)}
    issue('guide')
    wait(2000)
    assert.equal(s.result,'win')
    assert.equal(saveWar(career,prior.journal,s,inputs,prior.raw,storage).reason,'changed')
    assert.ok(saveWar(career,prior.journal,s,inputs,checkpoint.raw,storage).ok)
    const restored=loadCaptain(storage)
    assert.equal(restored.replay,null)
    return restored
  }
  return {storage,patrol}
}
test('two logged patrols remove a sunk submarine and credit each naval contact once',()=>{
  const {storage,patrol}=command()
  const first=patrol('wolf','C04',2)
  assert.deepEqual(availableOrders(first.reports[0].sunk),['raider','sweep'])
  const last=patrol('raider','C05',2,first)
  assert.equal(tourOver(last.reports),true)
  assert.equal(displacement([...last.reports.flatMap(r=>r.sunk),'C04']),11600)
  storage.setItem('',last.raw.replace('Clarke','ClarkeX'))
  assert.ok(loadCaptain(storage).error)
})
test('unopposed return and a damaged transport earn no displacement',()=>{
  const {patrol}=command()
  const first=patrol('sweep',null,0)
  assert.equal(tourOver(first.reports),false)
  const last=patrol('raider','C05',1,first)
  assert.deepEqual(last.reports[1].damaged,['C05'])
  assert.equal(displacement(last.reports.flatMap(r=>r.sunk)),0)
})

test('the heavy upgrade is spent for the full tour after one launch',()=>{
  const {patrol}=command()
  const first=patrol('wolf','C04',1,undefined,'heavy')
  assert.equal(first.reports[0].heavySpent,true)
  assert.deepEqual(first.reports[0].sunk,['C04'])
  const last=patrol('raider','C05',2,first)
  assert.equal(last.reports[1].heavySpent,true)
  assert.deepEqual(last.reports[1].sunk,['C05'])
})
