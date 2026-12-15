import test from 'node:test'
import assert from 'node:assert/strict'
import {heatDecision,heatMessage} from './drive.js'
import {decodeBattle,encodeBattle} from './single-check.js'
import {step,order,forecast} from './sim.js'

const raw='[15,15,331,[[0,"ocean112",1,"auto"],[0,"speed",16],[300,"speed",20]],1013007050]'
test('heat stop needs an upward crossing and assistance at speed or an explicit Next event',()=>{
  for(const [before,drive,rate,assist,seek,expected] of [
    [79,{heat:81},32,true,false,true],[79,{heat:80},2,true,false,true],
    [80,{heat:82},32,true,false,false],[79,{heat:81},1,true,false,false],
    [79,{heat:81},32,false,false,false],[79,{heat:81},32,false,true,true],
    [79,{heat:100,cooldown:60},32,true,false,false],[undefined,undefined,32,true,false,false]
  ])assert.equal(heatDecision(before,drive,rate,assist,seek),expected)
})
test('a warning preserves the speed order and journal, then cruise or continued heating is up to the player',()=>{
  const {state:s,inputs}=decodeBattle(raw)
  const edges=[]
  while(s.time<344){
    const before=s.battle.drive.heat
    step(s)
    if(heatDecision(before,s.battle.drive,32,true,false))edges.push(s.time)
  }
  assert.deepEqual(edges,[344])
  assert.equal(s.targetSpeed,20)
  const saved=encodeBattle(s,inputs)
  assert.match(heatMessage(s,forecast(s).trip),/81%.*8 kn limit in 10 s/)
  assert.equal(encodeBattle(s,inputs),saved)
  const continued=decodeBattle(saved).state
  order(s,'speed',16)
  assert.match(heatMessage(s,forecast(s).trip),/16 kn set/)
  for(let i=0;i<10;i++){
    const before=continued.battle.drive.heat
    step(continued)
    assert.equal(heatDecision(before,continued.battle.drive,32,true,false),false)
    step(s)
  }
  assert.equal(continued.battle.drive.cooldown,60)
  assert.equal(s.battle.drive.cooldown,0)
  assert.equal(s.battle.drive.heat,66)
})
