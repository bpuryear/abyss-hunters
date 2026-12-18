import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {campaignStamp} from '../captain-calendar.js'
import {startCareerPatrol,startWarPatrol} from '../captain-patrol.js'
import {loadCaptain,saveWar} from '../captain-save.js'
import {respond} from '../combat-watch.js'
import {order,step} from '../sim.js'
import {encodeBattle,record} from '../single-check.js'
import {watchView} from '../watch-view.js'
import {warReport} from '../war-patrol.js'

function tick(s){
  step(s)
  if(!s.result)respond(s)
}

function patrol(s,career,port){
  const inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value=null){
    if(key==='select')s.battle.selected=value
    else assert.notEqual(order(s,key,value),false,key)
    record(inputs,s,key,value)
  }
  function until(time){
    while(s.time<time&&!s.result)tick(s)
  }
  function save(){
    let raw=port?.raw??null
    const storage={getItem:()=>raw,setItem:(_,value)=>raw=value}
    assert.ok(saveWar(career,port?.journal??[],s,inputs,raw,storage).ok)
    const saved=loadCaptain(storage)
    if(port)assert.deepEqual(saved.replay.state,s)
    return saved
  }
  return {issue,until,save}
}

function firstReturn(career,transfer){
  const s=startCareerPatrol('raider',false,career.seed)
  assert.deepEqual(s.battle.passage.members,['C05','C06'])
  assert.equal(s.contacts.filter(v=>v.id==='C06').length,1)
  const {issue,until,save}=patrol(s,career)
  for(let i=0;i<4&&!s.battle.seen164.C05;i++){
    issue('survey','Sonar')
    until(s.time+12)
  }
  assert.ok(s.battle.seen164.C05)
  issue('select','C05')
  if(transfer)issue('prepare','heavy')
  until(s.time+24)
  if(transfer)issue('fire')
  until(s.time+36)
  issue('guide')
  until(3000)
  assert.equal(s.result,'win')
  const port=save()
  const uninterrupted=startWarPatrol({career,reports:[warReport(s)]},'wolf')
  assert.deepEqual(startWarPatrol(port,'wolf'),uninterrupted)
  assert.deepEqual(port.reports[0].sunk,transfer?['C05']:[])
  return port
}

function pair(seed,transfer,time){
  const career={version:2,name:'Reid',seed}
  const port=firstReturn(career,transfer)
  const s=startWarPatrol(port,'wolf')
  assert.deepEqual(s.battle.passage.members,[transfer?'C04':'C05','C06'])
  const {issue,until,save}=patrol(s,career,port)
  const line=transfer?'Tern at anchor · Petrel continues alone.':'Kelda and Tern · At anchor.'
  issue('speed',0)
  for(let t=time-(transfer?72:84);t<=time-48;t+=12){
    until(t)
    issue('survey','Sonar')
  }
  until(time-25)
  assert.ok(watchView(s).contacts.some(v=>v.id==='C06'))
  issue('select','C06')
  until(time-1)
  assert.equal(s.time,time-1)
  const ids=watchView(s).contacts.map(v=>v.id)
  assert.equal(ids.filter(id=>id==='C06').length,1)
  assert.ok(ids.includes('C04'))
  assert.equal(ids.includes('C05'),!transfer)
  assert.ok(!s.log.includes(line))
  const before=save()
  tick(s)
  tick(before.replay.state)
  assert.deepEqual(before.replay.state,s)
  assert.equal(s.contacts.filter(v=>v.id==='C06').length,1)
  assert.ok(watchView(s).contacts.find(v=>v.id==='C06').atAnchor)
  assert.deepEqual(s.logTimes.filter((_,i)=>s.log[i]===line),[time])
  const after=save()
  return {seed,transfer,time,date:campaignStamp(s,true),before:before.raw,after:after.raw}
}

export function dutyPairs(){
  for(const history of ['sunk','no-fire']){
    const path=new URL('../docs/evidence/faslane-service/1440-'+history+'-sailed.json',import.meta.url)
    const raw=readFileSync(path,'utf8')
    const {journal,replay}=loadCaptain({getItem:()=>raw})
    assert.equal(JSON.parse(journal[1].log)[0],110)
    assert.equal(encodeBattle(replay.state,replay.inputs),journal[1].log)
  }
  return [[7,496,120],[8,567,150]].flatMap(([seed,arrival,release])=>
    [pair(seed,false,arrival),pair(seed,true,release)])
}
