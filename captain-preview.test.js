import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {campaignHint,prepareDeparture} from './captain-flow.js'
import {loadCaptain,newCaptain,nextCaptain,saveCaptain} from './captain-save.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {record} from './single-check.js'

const fixture=path=>JSON.parse(readFileSync(new URL('./docs/evidence/'+path+'/report.json',import.meta.url)))
const read=raw=>loadCaptain({getItem:()=>raw})
function watch(c){
  const {state,inputs}=prepareDeparture(c)
  let raw=null
  const store={getItem:()=>raw,setItem:(_,v)=>{raw=v}}
  return {
    act(key,value){order(state,key,value);record(inputs,state,key,value)},
    at(t){
      while(state.time<t&&!state.result){step(state);respond(state)}
      assert.equal(state.time,t)
      assert.ok(saveCaptain(c,state,inputs,raw,store).ok)
      const slot=loadCaptain(store),before=structuredClone(slot.replay.state)
      const hint=campaignHint(slot)
      assert.deepEqual(slot.replay.state,before)
      assert.match(hint,/Chart paused$/)
      return hint
    }
  }
}

test('Ferry countdown becomes a named handover, keeping the actual exit',()=>{
  const p=watch(newCaptain('Lee','ferry'))
  p.act('speed',0)
  assert.match(p.at(899),/East exit selected · Reach Morrow .*00:01 left/)
  p.act('selectExit')
  const after=p.at(900)
  assert.match(after,/West exit selected · Lark covered Morrow/)
  assert.doesNotMatch(after,/East exit|left/)
})

test('A free patrol keeps its chosen area across an independent exit switch',()=>{
  const p=watch(newCaptain('Lee','free',7,true))
  p.act('selectExit')
  const hint=p.at(5)
  assert.match(hint,/Free patrol · Linden Roads .*\nWest exit selected/)
  assert.equal(hint.match(/Free patrol/g).length,1)
})

test('Next-day preview identifies the closing exit and avoids stale cargo deadlines',()=>{
  const first=fixture('service-ledger').cases.find(x=>x.id==='B').first
  const p=watch(nextCaptain(read(first).career,'onward'))
  p.act('speed',0)
  const pending=p.at(899)
  assert.match(pending,/Reach Lark .*00:01 left/)
  assert.doesNotMatch(pending,/missed|aboard/i)
  assert.match(p.at(900),/Transfer missed/)
  assert.match(p.at(1800),/East exit selected · Closed · Use West or wait 5m/)
  assert.doesNotMatch(p.at(2100),/closed|wait/i)
})

test('Port, loss and accord previews never advertise a paused voyage',()=>{
  const {first,ending}=fixture('service-ledger').cases[0]
  const loss=fixture('lost-command').runs[0].terminal
  for(const [raw,expected] of [[first,/In port/],[ending,/Ceasefire/],[loss,/Command lost.*06:05:05/]]){
    const hint=campaignHint(read(raw))
    assert.match(hint,expected)
    assert.doesNotMatch(hint,/selected|Chart paused/)
  }
  assert.match(campaignHint(read('{')),/unreadable/)
})

test('The same East closure leaves the two mail histories distinguishable',()=>{
  const first=fixture('service-ledger').cases.find(x=>x.id==='B').first
  const c=nextCaptain(read(first).career,'onward')
  const missed=watch(c),loaded=watch(c)
  missed.act('speed',0)
  loaded.act('heading',22)
  assert.doesNotMatch(loaded.at(446),/aboard|missed/i)
  assert.match(loaded.at(447),/Island mail aboard/)
  loaded.at(500)
  loaded.act('speed',0)
  for(const [time,wait] of [[1799,null],[1800,'5m'],[1801,'4m 59s'],[2099,'1s'],[2100,null]]){
    const a=missed.at(time),b=loaded.at(time)
    assert.match(a,/Island mail · Transfer missed/)
    assert.match(b,/Island mail aboard/)
    assert.doesNotMatch(a+b,/deliver|complete/i)
    const route='East exit selected'+(wait?' · Closed · Use West or wait '+wait:'')+' · Chart paused'
    for(const hint of [a,b])assert.equal(hint.split('\n')[1],route)
  }
})

test('A missed pier transfer remains visible after switching to the closed exit',()=>{
  const first=fixture('service-ledger').cases.find(x=>x.id==='A').first
  const p=watch(nextCaptain(read(first).career,'replacement'))
  p.act('speed',0)
  assert.doesNotMatch(p.at(1199),/missed|aboard/i)
  assert.match(p.at(1200),/Pier supplies · Transfer missed/)
  p.act('selectExit')
  assert.match(p.at(1800),/Pier supplies · Transfer missed .*\nEast exit selected · Closed/)
})

const morrow=read(fixture('morrow-history').port).career

for(const mission of ['survey','explore'])test(mission+' · East closure keeps the report outcome',()=>{
  const c=nextCaptain(morrow,mission,mission==='explore')
  for(const sent of [false,true]){
    const p=watch(c)
    if(mission==='survey')p.act('heading',22)
    if(!sent)p.act('speed',0)
    if(mission==='explore'){
      p.at(180)
      p.act('volunteerSurvey')
    }
    if(sent){
      p.at(480)
      p.act('speed',0)
      assert.doesNotMatch(p.at(548),/report sent/i)
      assert.match(p.at(549),/Weather report sent/)
    }else{
      assert.doesNotMatch(p.at(1199),/expired/)
      assert.match(p.at(1200),/Survey expired/)
    }
    for(const [time,wait] of [[1799,null],[1800,'5m'],[1801,'4m 59s'],[2099,'1s'],[2100,null]]){
      const hint=p.at(time)
      assert.equal(hint.match(/Weather report sent|Survey expired/g)?.length,1)
      assert.match(hint,sent?/Weather report sent/:/Survey expired/)
      if(wait)assert.equal(hint.split('\n')[1],'East exit selected · Closed · Use West or wait '+wait+' · Chart paused')
      else assert.doesNotMatch(hint,/Closed|Use West/)
    }
  }
})

test('Weather report survives a West hold, its interruption and restart',()=>{
  const p=watch(nextCaptain(morrow,'survey'))
  p.act('heading',22)
  p.at(480)
  p.act('speed',0)
  p.at(1350)
  p.act('selectExit')
  p.act('guide')
  for(const [time,status] of [[2219,'Hold 177 / 210 s'],[2220,'Closed · Morrow · 2m left'],
    [2339,'Closed · Morrow · 1s left'],[2340,'Hold 1 / 210 s']]){
    const hint=p.at(time)
    assert.match(hint,/Weather report sent/)
    assert.equal(hint.split('\n')[1],'West exit selected · '+status+' · Chart paused')
  }
})

test('An East hold preserves the actual passenger transfer without claiming delivery',()=>{
  for(const [seed,heading,time,result] of [[7,22,970,'Passengers aboard'],[7,36,985,'Lark covered Morrow'],[8,36,1054,'Morrow still waiting']]){
    const p=watch(newCaptain('Jo','ferry',seed))
    p.act('heading',heading)
    p.at(560)
    p.act('guide')
    const hint=p.at(time)
    assert.ok(hint.includes(result),hint)
    assert.equal(hint.split('\n')[1],'East exit selected · Hold 1 / 12 s · Chart paused')
    assert.doesNotMatch(hint,/delivered|home/i)
  }
})
