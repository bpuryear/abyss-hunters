import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadCaptain,nextCaptain,saveCaptain,endCaptain} from './captain-save.js'
import {prepareDeparture,campaignHint} from './captain-flow.js'
import {canTakeSupplies,freePierWindow,pierSite,ceasefireAt} from './captain-calendar.js'
import {serviceLedger} from './captain-review.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {decodeBattle,record} from './single-check.js'

const {runs}=JSON.parse(readFileSync(new URL('./docs/evidence/captain-credit/report.json',import.meta.url)))
function departure(id='A'){
  let raw=runs.find(r=>r.id===id).raw
  const store={getItem:()=>raw,setItem:(_,value)=>{raw=value}}
  const career=nextCaptain(loadCaptain(store).career,'explore')
  return {career,store}
}
function advance(s,time){
  while(!s.result&&s.time<time){step(s);respond(s)}
  assert.equal(s.time,time)
}

test('New replacement morning offers a voluntary pickup only inside the pier window',()=>{
  const {career}=departure()
  const {state:s}=prepareDeparture(career)
  assert.ok(career.events.includes(freePierWindow))
  for(let t=1;t<=1201;t++){
    advance(s,t)
    assert.equal(canTakeSupplies(s),t>=470&&t<=605)
    assert.equal(s.battle.career.pickup,undefined)
  }
  Object.assign(s,{x:pierSite.x+400,y:pierSite.y})
  assert.equal(order(s,'takeSupplies'),false)
  s.time=1200
  assert.equal(order(s,'takeSupplies',1),false)
  assert.equal(order(s,'takeSupplies'),true)
  assert.equal(order(s,'takeSupplies'),false)
  assert.equal(s.battle.career.pickup.at,1200)
  const mail=departure('C').career
  assert.ok(!mail.events.includes(freePierWindow))
  assert.equal(order(Object.assign(prepareDeparture(mail).state,{time:512,x:pierSite.x,y:pierSite.y}),'takeSupplies'),false)
})

test('Replaying a voluntary pickup preserves cargo but earns nothing at sea',()=>{
  const {career,store}=departure()
  const {state:s,inputs}=prepareDeparture(career)
  advance(s,512)
  assert.ok(order(s,'takeSupplies'))
  record(inputs,s,'takeSupplies')
  order(s,'speed',0)
  record(inputs,s,'speed',0)
  advance(s,2699)
  assert.ok(saveCaptain(career,s,inputs,store.getItem(),store).ok)
  const saved=loadCaptain(store)
  assert.deepEqual(saved.replay.state,s)
  assert.match(campaignHint(saved),/Supplies aboard/)
  assert.equal(order(saved.replay.state,'takeSupplies'),false)
  assert.ok(!decodeBattle(JSON.parse(saved.raw).journal,'explore'))
  advance(saved.replay.state,ceasefireAt)
  assert.ok(endCaptain(saved.career,saved.replay.state,saved.raw,store).ok)
  const final=loadCaptain(store).career
  assert.deepEqual(final.ending,{location:'sea',collectedAt:512})
  assert.equal(serviceLedger(final).assisted,0)
  assert.equal(serviceLedger(final).followupAssists,0)
})

test('Earlier departures without the public event retain their original offer set',()=>{
  const {career,store}=departure()
  const old={...career,events:career.events.filter(e=>e!==freePierWindow)}
  const {state:s,inputs}=prepareDeparture(old)
  advance(s,512)
  assert.ok(!saveCaptain(career,s,inputs,store.getItem(),store).ok)
  assert.ok(saveCaptain(old,s,inputs,store.getItem(),store).ok)
  const loaded=loadCaptain(store)
  assert.deepEqual(loaded.replay.state,s)
  assert.equal(order(loaded.replay.state,'takeSupplies'),false)
})

test('Switching area keeps the public invitation, switching the ferry outcome removes it',()=>{
  const {store}=departure()
  const linden=nextCaptain(loadCaptain(store).career,'explore',true)
  const {state:s,inputs}=prepareDeparture(linden)
  assert.equal(s.targetHeading,22)
  assert.ok(s.battle.career.freePier)
  advance(s,512)
  assert.ok(!canTakeSupplies(s))
  assert.ok(saveCaptain(linden,s,inputs,store.getItem(),store).ok)
  assert.deepEqual(loadCaptain(store).replay.state,s)
  const mail=departure('C')
  mail.career.events.push(freePierWindow)
  const wrong=prepareDeparture(mail.career)
  assert.ok(!saveCaptain(mail.career,wrong.state,wrong.inputs,mail.store.getItem(),mail.store).ok)
})
