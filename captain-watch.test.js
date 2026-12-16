import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {advanceCareer,careerTask} from './captain-watch.js'
import {saveBattle} from './single-check.js'

function sail(mission,heading,available=true){
  const s=startCareerPatrol(mission)
  s.battle.career.reliefAvailable=available
  order(s,'heading',heading)
  while(s.time<1200&&!s.result){step(s);respond(s)}
  assert.equal(s.time,1200)
  assert.equal(s.result,null)
  assert.equal(s.battle.career.stormAt,1200)
  return s
}

test('the responder depends on reaching Morrow and relief availability, independent of orders',()=>{
  for(const mission of ['ferry','free']){
    const helped=sail(mission,22),elsewhere=sail(mission,36),alone=sail(mission,36,false)
    assert.equal(helped.battle.career.ferry.responder,'Sable')
    assert.equal(helped.battle.career.ferry.at,451)
    assert.equal(elsewhere.battle.career.ferry.responder,'Lark')
    assert.equal(alone.battle.career.ferry.responder,'none')
    assert.equal(careerTask(helped).task,'Passengers aboard')
    assert.equal(careerTask(elsewhere).task,'Lark covered Morrow')
    assert.equal(helped.log.filter(line=>line.includes('passengers transferred')).length,1)
  }
})

test('the transfer includes the edge and last second, then stays resolved',()=>{
  const s=startCareerPatrol('ferry'),f=s.battle.career.ferry
  s.time=f.due
  s.x=f.x+f.radius
  s.y=f.y
  assert.match(advanceCareer(s),/Sable/)
  assert.equal(advanceCareer(s),undefined)
  assert.equal(f.responder,'Sable')
})

test('a campaign cannot write its embedded replay into the standalone slot',()=>{
  const s=startCareerPatrol('free')
  const storage={getItem:()=>null,setItem:()=>assert.fail('standalone slot touched')}
  assert.equal(saveBattle(s,[[0,'ocean207-2',0,'manual']],null,storage),false)
})

test('the mail crossing moves while pier supplies stay put and both windows can lapse',()=>{
  for(const mission of ['onward','replacement']){
    const s=startCareerPatrol(mission),p=s.battle.career.pickup
    order(s,'heading',mission==='onward'?335:22)
    while(s.time<450){step(s);respond(s)}
    assert.equal(p.x,mission==='onward'?950:-1000)
    assert.ok(careerTask(s).task.includes(p.name))
    while(s.time<=p.due){step(s);respond(s)}
    assert.equal(s.result,null)
    assert.equal(p.at,undefined)
    assert.equal(careerTask(s).task,'Transfer missed')
    assert.equal(s.log.filter(line=>line.includes('transfer window closed')).length,1)
  }
})
