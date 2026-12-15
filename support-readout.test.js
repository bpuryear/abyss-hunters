import test from 'node:test'
import assert from 'node:assert/strict'
import {supportReadout} from './support-readout.js'
import {chooseSupport,tickSupport,workrooms} from './support.js'
import {reviewFrame} from './review.js'
import {prepareCrossing} from './crossing.js'
import {newTheatre} from './breakwater.js'
import {sortie} from './sim.js'

function fixture(){
  const s=prepareCrossing(sortie(newTheatre(1987,2),0))
  assert.equal(supportReadout(s),null)
  s.time=s.battle.lastOwn=75
  const review=[reviewFrame(s)]
  function tick(n){
    while(n--){
      s.time++
      tickSupport(s)
      review.push(reviewFrame(s))
    }
  }
  function read(tone){
    const copy=structuredClone({s,review})
    const info=supportReadout(s,review)
    assert.deepEqual({s,review},copy)
    assert.equal(info.tone,tone)
    for(const text of [info.title,info.detail])assert.ok(text.length>0&&text.length<=21,text)
    assert.ok(info.detail.includes('Crew '+s.battle.support.left+'s'))
    return info
  }
  return {s,tick,read}
}

test('support work and budget freeze at the water threshold, then resume',()=>{
  for(const [i,name] of workrooms.entries()){
    const {s,tick,read}=fixture()
    read('available')
    assert.ok(chooseSupport(s,i))
    assert.ok(read('busy').title.includes(name))
    tick(4)
    const before=read('busy')
    s.battle.own.rooms[i]=s.battle.own.water=100
    tick(3)
    assert.equal(read('held').detail,'Held '+before.detail.replace(' left',''))
    s.battle.own.rooms[i]=s.battle.own.water=99
    tick(1)
    assert.notEqual(read('busy').detail,before.detail)
    assert.equal(s.battle.support.left,55)
  }
})

test('recent completion lasts six ticks and gives way to current work',()=>{
  const {s,tick,read}=fixture()
  chooseSupport(s,1)
  tick(15)
  assert.match(read('completed').title,/Quarters/)
  tick(5)
  read('completed')
  tick(1)
  read('available')
  chooseSupport(s,0)
  tick(45)
  assert.match(read('completed').title,/Workshop/)
  tick(6)
  read('unavailable')
  const other=fixture()
  chooseSupport(other.s,2)
  other.tick(30)
  other.read('completed')
  chooseSupport(other.s,1)
  other.read('busy')
})

test('unspent budget alone does not imply available jobs',()=>{
  const {s,tick,read}=fixture()
  chooseSupport(s,2)
  tick(36)
  s.battle.own.rooms[1]=s.battle.own.water=100
  read('unavailable')
  s.battle.own.rooms[1]=s.battle.own.water=99
  read('available')
})

test('idle HUD counts only open jobs that can finish by the deadline',()=>{
  const {s,tick,read}=fixture()
  chooseSupport(s,1)
  tick(15)
  s.deadline=s.time+10
  read('completed')
  tick(6)
  assert.equal(read('unavailable').title,'No job fits')
  s.deadline=s.time+30
  read('available')
  s.deadline--
  assert.equal(read('unavailable').title,'No job fits')
})

test('active support uses remaining work, with water holds taking priority over deadline warnings',()=>{
  const {s,tick,read}=fixture()
  chooseSupport(s,0)
  tick(10)
  s.deadline=s.time+35
  read('busy')
  s.battle.own.rooms[0]=s.battle.own.water=100
  tick(1)
  read('held')
  s.battle.own.rooms[0]=s.battle.own.water=99
  const warning=read('unavailable')
  assert.equal(warning.title,'Workshop · Too late')
  assert.equal(warning.detail,'1s short · Crew 50s')
  assert.ok(chooseSupport(s,-1))
  read('available')
})
