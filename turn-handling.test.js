import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'

function patrol(mode,speed){
  const s=startEncounter(1987,false,0,true,mode,'manual')
  assert.equal(s.turnRate,0)
  order(s,'speed',speed)
  for(let i=0;i<20;i++)step(s)
  assert.equal(s.speed,speed)
  assert.equal(s.turnRate,0)
  return s
}

const arc=(from,to)=>(to-from+540)%360-180

function settle(s,target){
  order(s,'heading',target)
  const direction=Math.sign(arc(s.heading,target))
  const rates=[]
  const acceleration=s.battle.own.helm ? .1 : .4
  let lastMotion=0
  for(let t=0;t<120;t++){
    const previous=s.heading
    step(s)
    assert.ok(!s.result&&s.heading>=0&&s.heading<360)
    assert.equal(s.targetHeading,target)
    const motion=arc(previous,s.heading)
    assert.ok(direction*motion>=-1e-9,'turn reversed before settling')
    assert.ok(Math.abs(motion-lastMotion)<=acceleration+1e-9,'heading changed rate abruptly')
    lastMotion=motion
    assert.ok(direction*s.turnRate>=0)
    rates.push(s.turnRate)
    if(s.heading===target&&s.turnRate===0)break
  }
  assert.ok(Math.abs(lastMotion)<=acceleration+1e-9,'settled without braking')
  assert.equal(s.heading,target)
  assert.equal(s.turnRate,0)
  for(let t=0;t<5;t++){
    step(s)
    assert.deepEqual([s.heading,s.turnRate],[target,0])
  }
  return rates
}

test('a stopped boat turns more slowly than one making way',()=>{
  const stopped=patrol('ocean199-2',0),moving=patrol('ocean199-2',16)
  const slow=settle(stopped,72),fast=settle(moving,72)
  assert.ok(fast[0]>0&&fast[0]<Math.max(...fast))
  assert.ok(Math.max(...slow)<Math.max(...fast))
  assert.ok(slow.length>fast.length)
  assert.deepEqual([stopped.speed,moving.speed],[0,16])
})

test('helm damage limits the rate and delays completion of the same turn',()=>{
  const sound=patrol('ocean204-0',9),damaged=structuredClone(sound)
  damaged.battle.own.helm=1
  const normal=settle(sound,54),limited=settle(damaged,54)
  assert.ok(Math.max(...limited)>0&&Math.max(...limited)<=.45+1e-9)
  assert.ok(Math.max(...normal)>Math.max(...limited))
  assert.ok(limited.length>normal.length)
})

test('north crossings take the short arc and one-degree corrections settle in both directions',()=>{
  const s=patrol('ocean207-2',9)
  const port=settle(s,357)
  assert.ok(Math.min(...port)<0)
  const starboard=settle(s,3)
  assert.ok(Math.max(...starboard)>0)
  settle(s,0)
  settle(s,359)
  settle(s,0)
  settle(s,1)
})

test('a half-turn takes the consistent port arc and brakes before arrival',()=>{
  const s=patrol('ocean207-0',16)
  const rates=settle(s,216)
  assert.equal(Math.min(...rates),-2)
  assert.ok(rates.at(-2)>-1&&rates.at(-2)<0)
})
