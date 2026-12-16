import test from 'node:test'
import assert from 'node:assert/strict'
import {ceasefireAt} from './captain-calendar.js'
import {captainKey,newCaptain,saveCaptain,settleCaptain,nextCaptain,waitCaptain,endCaptain,loadCaptain} from './captain-save.js'
import {startCareerPatrol} from './captain-patrol.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

const invalid={ok:false,reason:'invalid'},changed={ok:false,reason:'changed'}
function memory(raw=null){
  return {
    getItem(k){assert.equal(k,captainKey);return raw},
    setItem(k,v){assert.equal(k,captainKey);raw=v}
  }
}
function advance(s,time){
  while(s.time<time&&!s.result){step(s);respond(s)}
}
function departure(){
  const storage=memory()
  const captain=newCaptain('Lee','ferry'),first=startCareerPatrol('ferry')
  const inputs=[[0,'ocean207-2',0,'manual']]
  const initial=saveCaptain(captain,first,inputs,null,storage)
  order(first,'heading',22)
  advance(first,1200)
  order(first,'guide')
  advance(first,2000)
  assert.equal(first.result,'win')
  const port=settleCaptain(captain,first,initial.raw,storage)
  assert.deepEqual(waitCaptain(port.career,port.raw,storage),invalid)
  assert.deepEqual(endCaptain(port.career,null,port.raw,storage),invalid)
  const career=nextCaptain(port.career,'onward'),s=startCareerPatrol('onward')
  const launched=saveCaptain(career,s,inputs,port.raw,storage)
  assert.ok(launched.ok)
  return {storage,career,s,inputs,raw:launched.raw}
}
function checkEnd(storage,prior,result,location,collectedAt){
  assert.ok(result.ok,result.reason)
  const {career,raw}=result
  assert.equal(career.calendar,'1984-06-19T06:45:00Z')
  assert.equal(career.waiting,undefined)
  assert.deepEqual(career.ending,{location,collectedAt})
  assert.deepEqual(career.events,[...prior.events,'north-haven-diversion','ceasefire'])
  assert.deepEqual(career.portReport,prior.portReport)
  assert.deepEqual(career.secondReport,prior.secondReport)
  assert.deepEqual(loadCaptain(storage),{career,raw,ended:true})
  assert.equal(JSON.parse(raw).journal,null)
  assert.equal(nextCaptain(career,'explore'),null)
  assert.deepEqual(waitCaptain(career,raw,storage),invalid)
  assert.deepEqual(endCaptain(career,null,raw,storage),invalid)
  assert.equal(storage.getItem(captainKey),raw)
  const corrupted=raw.replace('north-haven-diversion','unused')
  assert.deepEqual(loadCaptain(memory(corrupted)),{raw:corrupted,error:true})
}

test('port wait persists separately from the return and ends exactly once',()=>{
  const {storage,career,s,raw}=departure()
  order(s,'heading',22)
  advance(s,1200)
  order(s,'guide')
  advance(s,2000)
  assert.equal(s.result,'win')
  const port=settleCaptain(career,s,raw,storage)
  assert.deepEqual(waitCaptain(port.career,raw,storage),changed)
  const waiting=waitCaptain(port.career,port.raw,storage)
  assert.equal(waiting.career.calendar,'1984-06-19T06:44:55Z')
  assert.equal(waiting.career.waiting,true)
  const slot=loadCaptain(storage)
  assert.deepEqual(slot,{raw:waiting.raw,career:waiting.career,inPort:true})
  assert.deepEqual(waitCaptain(slot.career,slot.raw,storage),invalid)
  assert.deepEqual(endCaptain(port.career,null,port.raw,storage),changed)
  assert.deepEqual(endCaptain(slot.career,s,slot.raw,storage),invalid)
  const ended=endCaptain(slot.career,null,slot.raw,storage)
  checkEnd(storage,slot.career,ended,'port',447)
  assert.deepEqual(endCaptain(slot.career,null,slot.raw,storage),changed)
  assert.equal(storage.getItem(captainKey),ended.raw)
})

test('a late return never moves the captain back to 06:44:55',()=>{
  const {storage,career,s,raw}=departure()
  order(s,'speed',0)
  advance(s,2050)
  order(s,'guide')
  advance(s,ceasefireAt)
  assert.equal(s.result,'win')
  assert.equal(s.time,2699)
  const port=settleCaptain(career,s,raw,storage)
  const waiting=waitCaptain(port.career,port.raw,storage)
  assert.equal(waiting.career.calendar,'1984-06-19T06:44:59Z')
  assert.equal(loadCaptain(storage).career.waiting,true)
  checkEnd(storage,waiting.career,endCaptain(waiting.career,null,waiting.raw,storage),'port',null)
})

test('at sea an exact ceasefire persists cargo aboard without a port report',()=>{
  const {storage,career,s,inputs,raw}=departure()
  assert.deepEqual(endCaptain(career,null,raw,storage),invalid)
  assert.deepEqual(waitCaptain(career,raw,storage),invalid)
  order(s,'heading',22)
  inputs.push([0,'heading',22])
  advance(s,500)
  order(s,'speed',0)
  inputs.push([500,'speed',0])
  advance(s,ceasefireAt-1)
  assert.equal(s.battle.career.pickup.at,447)
  assert.deepEqual(endCaptain(career,s,raw,storage),invalid)
  const saved=saveCaptain(career,s,inputs,raw,storage)
  assert.ok(saved.ok)
  const slot=loadCaptain(storage)
  const live=slot.replay.state
  advance(live,ceasefireAt)
  assert.equal(live.result,'ceasefire')
  assert.deepEqual(endCaptain(slot.career,live,raw,storage),changed)
  for(const update of [{result:'win'},{time:2699},{time:2701}]){
    assert.deepEqual(endCaptain(slot.career,{...live,...update},slot.raw,storage),invalid)
  }
  const wrong=structuredClone(live)
  wrong.battle.career.pickup.at=901
  assert.deepEqual(endCaptain(slot.career,wrong,slot.raw,storage),invalid)
  assert.equal(storage.getItem(captainKey),slot.raw)
  const ended=endCaptain(slot.career,live,slot.raw,storage)
  checkEnd(storage,slot.career,ended,'sea',447)
  assert.equal(ended.career.secondReport,undefined)
  assert.deepEqual(saveCaptain(ended.career,s,inputs,ended.raw,storage),invalid)
  assert.deepEqual(endCaptain(slot.career,live,slot.raw,storage),changed)
  assert.equal(storage.getItem(captainKey),ended.raw)
})

test('a pre-accord checkpoint past 06:45 keeps its original clock through return',()=>{
  // Frozen before the ceasefire rule. A stationary second patrol at 06:45:01.
  const raw=String.raw`{"career":{"version":1,"name":"Lee","mission":"onward","service":"Royal Navy","rank":"Commander","boat":"HMS Sable","port":"Faslane","departure":"1984-06-19T06:00:00Z","calendar":"1984-06-19T06:45:01Z","seed":7,"events":["ferry-request","relief-sailing","north-haven-forecast","lark-sailing","north-haven-closed"],"portReport":{"mission":"ferry","responder":"Sable","at":451,"time":1247,"reliefAvailable":true}},"journal":"[103,7,2701,[[0,\"ocean207-2\",0,\"manual\"],[0,\"speed\",0]],376985207]","check":3131331422}`
  const storage=memory(raw),slot=loadCaptain(storage)
  assert.equal(slot.raw,raw)
  const s=slot.replay.state
  assert.equal(s.time,2701)
  assert.equal(s.battle.career.legacy,true)
  assert.equal(s.result,null)
  assert.deepEqual(saveCaptain(slot.career,s,slot.replay.inputs,raw,storage),{ok:true,raw})
  order(s,'guide')
  advance(s,4500)
  assert.equal(s.result,'win')
  const result=settleCaptain(slot.career,s,raw,storage)
  assert.ok(result.ok)
  const port=loadCaptain(storage)
  assert.equal(port.inPort,true)
  assert.equal(port.career.secondReport.time,s.time)
  assert.deepEqual(waitCaptain(port.career,port.raw,storage),invalid)
  assert.deepEqual(endCaptain(port.career,null,port.raw,storage),invalid)
  assert.equal(storage.getItem(captainKey),result.raw)
})
