import assert from 'node:assert/strict'
import {campaignStamp} from '../captain-calendar.js'
import {startCareerPatrol,startWarPatrol} from '../captain-patrol.js'
import {loadCaptain,saveWar} from '../captain-save.js'
import {respond} from '../combat-watch.js'
import {order,step} from '../sim.js'
import {record} from '../single-check.js'
import {watchView} from '../watch-view.js'
import {warReport} from '../war-patrol.js'

function tick(s){
  step(s)
  if(!s.result)respond(s)
}

function pair(seed,transfer,joined=false){
  const time=joined?5971:540
  const career={version:2,name:'Reid',seed}
  const s=startCareerPatrol('raider',false,seed)
  const inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value){
    if(key==='select')s.battle.selected=value
    else assert.notEqual(order(s,key,value),false,key)
    record(inputs,s,key,value)
  }
  function until(t){
    while(s.time<t&&!s.result)tick(s)
    assert.equal(s.time,t)
  }
  function save(state,commands){
    let raw=null
    const storage={getItem:()=>raw,setItem:(_,value)=>raw=value}
    assert.ok(saveWar(career,[],state,commands,null,storage).ok)
    const saved=loadCaptain(storage)
    if(!state.result)assert.deepEqual(saved.replay.state,state)
    return saved
  }
  issue('speed',0)
  const first=joined?5875:444
  for(let t=first;t<=first+36;t+=12){
    until(t)
    issue('survey','Sonar')
  }
  until(time-25)
  const ids=watchView(s).contacts.map(v=>v.id)
  for(const id of ['C04','C05','C06'])assert.ok(ids.includes(id))
  issue('select','C06')
  until(time-1)
  assert.equal(s.battle.selected,'C06')
  const before=save(s,inputs)
  const {state:resumed,inputs:commands}=before.replay
  tick(s)
  tick(resumed)
  assert.equal(s.time,time)
  assert.deepEqual(resumed,s)
  if(joined)assert.equal(s.battle.passage.petrel.joined,time)
  const after=save(s,inputs)
  assert.equal(save(resumed,commands).raw,after.raw)
  const date=campaignStamp(s,true)
  for(const [state,log] of [[s,inputs],[resumed,commands]]){
    assert.notEqual(order(state,'guide',null),false)
    record(log,state,'guide',null)
    while(state.time<time+2460&&!state.result)tick(state)
    assert.equal(state.result,'win')
  }
  assert.deepEqual(resumed,s)
  const uninterrupted=startWarPatrol({career,reports:[warReport(s)]},'wolf')
  assert.deepEqual(startWarPatrol(save(resumed,commands),'wolf'),uninterrupted)
  return {seed,transfer,time,date,before:before.raw,after:after.raw}
}

export function concurrentPairs(joined=false){
  if(joined)return [pair(7,true,true)]
  return [pair(7,true),pair(8,false)]
}
