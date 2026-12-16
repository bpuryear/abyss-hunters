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
  assert.match(p.at(899),/Reach Lark .*00:01 left/)
  assert.match(p.at(900),/Transfer missed/)
  assert.match(p.at(1800),/East exit closed · Use West or wait 05:00/)
  assert.doesNotMatch(p.at(2100),/closed|wait/)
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
