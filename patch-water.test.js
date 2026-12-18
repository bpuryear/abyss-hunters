import {wolfHuntJournal} from './tools/wolf-hunt-journal.mjs'
import {loadCaptain} from './captain-save.js'
import {warHint} from './captain-flow.js'
import {updateCrew} from './patch-ui.js'
import {damageSheet,patchWater} from './damage-sheet.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {record,encodeBattle,decodeBattle} from './single-check.js'
import {setWater,waterReadout,full} from './integrity.js'
import {patchOffer,patchSeconds} from './patch.js'

function advance(s,time){
  while(s.time<time&&!s.result){
    step(s)
    respond(s)
  }
  assert.equal(s.time,time)
}

function driveHit(){
  const s=startCareerPatrol('raider',false,7)
  const inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value=null){
    if(key==='select')s.battle.selected=value
    else assert.ok(order(s,key,value))
    record(inputs,s,key,value)
  }
  issue('survey','Sonar')
  advance(s,12)
  issue('select','C05')
  issue('prepare','single')
  advance(s,36)
  issue('fire')
  advance(s,133)
  issue('survey','Sonar')
  advance(s,143)
  const restored=decodeBattle(encodeBattle(s,inputs),'raider').state
  assert.deepEqual(restored,s)
  return restored
}

function actual(s,key){
  const copy=structuredClone(s)
  assert.ok(order(copy,key))
  if(key==='patch')respond(copy)
  advance(copy,s.time+patchSeconds)
  const {own,pumping}=copy.battle
  const {level,trend,leak}=waterReadout(own,copy.repairing,pumping)
  return level+' water · '+(leak?trend.toLowerCase():'leaks sealed')
}

function compare(s){
  const offer=patchOffer(s)
  const before=structuredClone({s,offer})
  const pair=patchWater(s,offer)
  assert.deepEqual({s,offer},before)
  const {patch,skip}=pair
  assert.deepEqual({patch,skip},{patch:actual(s,'patch'),skip:actual(s,'declinePatch')})
  return {patch,skip}
}

test('saved Drive hit with one second left forecasts both choices through patch completion',()=>{
  const s=driveHit()
  const {key,left}=patchOffer(s)
  assert.deepEqual([key,left],['drive',1])
  assert.deepEqual(compare(s),{patch:'7% water · leaks sealed',skip:'7% water · rising'})
})

test('Skip keeps the pumps running and a Drive patch leaves a second leak open',()=>{
  const s=driveHit()
  assert.ok(order(s,'pump'))
  assert.deepEqual(compare(s),{patch:'7% water · leaks sealed',skip:'0% water · holding'})
  s.battle.own.helm=1
  assert.deepEqual(compare(s),{patch:'17% water · rising',skip:'2% water · holding'})
})

test('only show a safe, available war patch with time to finish',()=>{
  const s=driveHit()
  const offer=patchOffer(s)
  assert.equal(patchWater(s,undefined),undefined)
  s.deadline=s.time+patchSeconds
  assert.deepEqual(compare(s),{patch:'7% water · leaks sealed',skip:'7% water · rising'})
  assert.equal(patchWater({...s,deadline:s.deadline-1},offer),undefined)
  const legacy=structuredClone(s)
  delete legacy.battle.career.war
  assert.equal(patchWater(legacy,patchOffer(legacy)),undefined)
  setWater(s.battle.own,full-1)
  const blocked=patchOffer(s)
  assert.ok(blocked.unsafe)
  assert.equal(patchWater(s,blocked),undefined)
})

test('Continue, Systems and the crew agree when flood risk rules out the Drive patch',()=>{
  const s=driveHit(),ui={}
  const get=id=>ui[id]??={}
  const preview=()=>warHint({career:{name:'Reid'},replay:{state:s}})
  assert.match(preview(),/Drive patch · Decide in 1 s/)
  // Construct the high-water edge on the same replayed incident.
  setWater(s.battle.own,full-1)
  const before=structuredClone(s)
  assert.match(preview(),/Drive · Patch blocked · flood risk · Window closes in 1 s/)
  assert.match(damageSheet(s),/data-detail="patch" disabled>Patch Drive<\/button><span>[^<]+<\/span><span>Patch blocked · flood risk</)
  updateCrew(s,{},get,get)
  assert.match(ui.crewTask.textContent,/Sable · Drive · Window closes in 1s/)
  assert.equal(ui.crewETA.textContent,'Patch blocked · flood risk')
  assert.match(ui.crewCost.textContent,/Patch needs 30s with pumps off/)
  assert.doesNotMatch(ui.crewCost.textContent,/restore/)
  assert.ok(ui.patch.disabled&&!ui.declinePatch.hidden&&ui.crewWater.hidden)
  assert.equal(order(s,'patch'),false)
  assert.deepEqual(s,before)
  assert.ok(order(s,'declinePatch'))
  assert.equal(s.repairs,before.repairs)
  assert.doesNotMatch(preview(),/Patch blocked/)
})

test('an unattended blocked Helm patch expires after 18 seconds with both kits intact',()=>{
  const {state:s}=decodeBattle('[21,1,757,[[0,"ocean159",0,"manual"],[520,"depth",220]],1258525723]')
  assert.match(damageSheet(s),/Patch window closes in 18s after resuming/)
  for(let left=18;left>0;left--){
    const offer=patchOffer(s)
    assert.equal(offer.left,left)
    assert.ok(offer.unsafe)
    assert.match(damageSheet(s,true),new RegExp('Patch window closes in '+left+'s'))
    step(s)
  }
  assert.equal(patchOffer(s),undefined)
  assert.equal(s.repairs,2)
  assert.ok(!s.battle.patch)
  assert.doesNotMatch(damageSheet(s),/Patch blocked/)
})

test('a sealed Drive drains without restarting pumps while the hunt stays actionable',()=>{
  const s=driveHit(),ui={}
  const get=id=>ui[id]??={}
  const refresh=()=>{
    const before=structuredClone(s)
    updateCrew(s,{},get,get)
    assert.deepEqual(s,before)
    assert.ok(!ui.breakOff.hidden&&!ui.huntExits.hidden)
    return ui.crewReceipt.hidden?'':ui.crewReceipt.textContent
  }
  assert.ok(order(s,'pump'))
  assert.ok(order(s,'patch'))
  respond(s)
  advance(s,172)
  assert.equal(refresh(),'')
  for(let t=173;t<179;t++){
    advance(s,t)
    assert.equal(refresh(),'Pumps off · Draining automatically')
    assert.equal(s.battle.own.water,47-4*(t-173))
    assert.equal(s.speed,4+.5*(t-173))
    assert.equal(s.targetSpeed,9)
    assert.ok(!s.battle.pumping)
    assert.equal(order(s,'pump'),false)
  }
  advance(s,179)
  assert.equal(refresh(),'')
  advance(s,185)
  assert.equal(s.battle.own.water,0)
  assert.equal(s.speed,9)
})

test('a remaining leak, new hit or dry boat cannot claim automatic drainage',()=>{
  const s=driveHit(),ui={}
  const get=id=>ui[id]??={}
  assert.ok(order(s,'patch'))
  respond(s)
  advance(s,173)
  for(const change of [
    b=>{b.own.helm=1},
    b=>{b.own.drive=1;b.pumping=true},
    b=>{setWater(b.own,0)},
    b=>{b.lastOwn=174}
  ]){
    const copy=structuredClone(s)
    advance(copy,174)
    change(copy.battle)
    updateCrew(copy,{},get,get)
    assert.ok(ui.crewReceipt.hidden)
  }
})

test('Reid’s Drive recovery separates current water, dry forecast and estimate guards',()=>{
  const s=driveHit()
  assert.ok(order(s,'patch'))
  respond(s)
  advance(s,173)
  const sheet=damageSheet(s)
  assert.match(sheet,/Boat water 7% · falling/)
  assert.match(sheet,/Dry ~03:05/)
  assert.match(sheet,/Forecast at 03:53/)
  assert.match(sheet,/0% water · sealed/)
  assert.doesNotMatch(sheet,/0% dry/)
  for(const change of [
    b=>{b.own.helm=1},
    b=>{b.support.active=0},
    b=>{b.pumping=true}
  ]){
    const copy=structuredClone(s)
    change(copy.battle)
    assert.doesNotMatch(damageSheet(copy),/Dry ~/)
  }
  advance(s,183)
  assert.equal(s.speed,9)
  advance(s,184)
  assert.match(damageSheet(s),/Boat water &lt;1% · falling/)
  advance(s,185)
  assert.doesNotMatch(damageSheet(s),/Dry ~/)
})

test('Wolf · equal water at 30s still leaves different leaks throughout the decision window',()=>{
  const raw=wolfHuntJournal(158,{evadeAt:Infinity})
  const {state:s}=loadCaptain({getItem:()=>raw}).replay
  const ui={},get=id=>ui[id]??={}
  for(let t=158;t<176;t++){
    advance(s,t)
    const before=structuredClone(s)
    const pair=patchWater(s,patchOffer(s))
    updateCrew(s,{},get,get)
    assert.deepEqual(s,before)
    assert.equal(pair.patch,pair.skip)
    assert.equal(ui.waterPatch.textContent,'Leaks after Patch · Drive')
    assert.equal(ui.waterSkip.textContent,'Leaks after Skip · Drive + Trim')
    for(const choice of ['patch','declinePatch']){
      const branch=structuredClone(s)
      assert.ok(order(branch,choice))
      respond(branch)
      advance(branch,t+patchSeconds)
      const m=branch.battle.own
      assert.equal(m.drive,1)
      assert.equal(m.trim,choice==='patch'?0:1)
      assert.ok(m.rooms[2]>0) // Retained water alone does not indicate an open leak.
      const {level,trend}=waterReadout(m)
      assert.equal(ui.waterHorizon.textContent,'Both at 30s if no hits · '+level+' water '+trend.toLowerCase())
      const start=m.water
      advance(branch,t+patchSeconds+1)
      assert.equal(m.water-start,choice==='patch'?1:3)
    }
  }
  updateCrew(driveHit(),{},get,get)
  assert.equal(ui.waterHorizon.textContent,'30s from now · Barring new hits')
  assert.equal(ui.waterPatch.textContent,'Patch · 7% water · leaks sealed')
})

test('A failed Drive still leaks after one patch and retains the reduce-only warning',()=>{
  const s=driveHit(),ui={},get=id=>ui[id]??={}
  s.battle.own.drive=2
  updateCrew(s,{},get,get)
  assert.match(ui.crewCost.textContent,/reduce leak only/)
  assert.doesNotMatch(ui.waterPatch.textContent,/sealed/)
  assert.equal(patchWater(s,patchOffer(s)).leaks,undefined)
})
