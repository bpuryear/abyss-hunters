import test from 'node:test'
import assert from 'node:assert/strict'
import {newSupport} from './support.js'
import {supportCost,nextJobs} from './support-cost.js'

function crew(left=60,progress=[0,0,0]){
  return {single:true,battle:{lastOwn:0,own:{water:0,rooms:[0,0,0]},
    support:{...newSupport(),left,progress}}}
}

test('shows only other jobs newly priced out by the assignment',()=>{
  const s=crew()
  assert.deepEqual(supportCost(s,2),{left:30,excluded:['Workshop']})
  assert.deepEqual(supportCost(s,0),{left:15,excluded:['Stores']})
  assert.deepEqual(supportCost(s,1),{left:45,excluded:[]})
  assert.deepEqual(supportCost(crew(30),2),{left:0,excluded:['Quarters']})
})

test('counts partial progress on both jobs and preserves an exact fit',()=>{
  const s=crew(40,[15,0,5])
  s.battle.support.active=2
  const before=structuredClone(s)
  assert.deepEqual(supportCost(s,2),{left:15,excluded:['Workshop']})
  assert.deepEqual(supportCost(s,0),{left:10,excluded:['Quarters','Stores']})
  assert.deepEqual(s,before)
})

test('completed work and previously unaffordable jobs are never excluded',()=>{
  const s=crew(30,[0,15,15])
  assert.deepEqual(supportCost(s,2),{left:15,excluded:[]})
  assert.deepEqual(supportCost(s,1),{left:30,excluded:[]})
})

test('a temporary water hold does not change the crew budget comparison',()=>{
  const s=crew()
  s.battle.own={water:200,rooms:[100,0,100]}
  assert.deepEqual(supportCost(s,2),{left:30,excluded:['Workshop']})
  assert.deepEqual(supportCost(s,0),{left:15,excluded:['Stores']})
})

test('follow-up time distinguishes alternative jobs, both jobs and a spent crew',()=>{
  const s={...crew(),time:75,deadline:330}
  const after=nextJobs(s,1)
  assert.deepEqual(after.fits,['Workshop','Stores'])
  assert.equal(after.together,false)
  s.battle.support.left=90
  assert.equal(nextJobs(s,1).together,true)
  s.battle.support.left=30
  assert.deepEqual(nextJobs(s,2).fits,[])
})

test('follow-up uses partial work and exact deadline, not completed jobs',()=>{
  const s={...crew(70,[15,0,5]),time:75,deadline:120}
  const before=structuredClone(s)
  assert.deepEqual(nextJobs(s,1).fits,['Workshop','Stores'])
  assert.equal(nextJobs(s,1).together,false)
  assert.deepEqual(s,before)
  s.deadline--
  assert.deepEqual(nextJobs(s,1).fits,['Stores'])
  s.battle.support.progress[2]=30
  assert.deepEqual(nextJobs(s,1).fits,[])
})
