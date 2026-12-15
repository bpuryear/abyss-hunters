import test from 'node:test'
import assert from 'node:assert/strict'
import {civilianReport} from './civilian-report.js'
import {startEncounter} from './planner.js'

test('published convoy readings are formatted snapshots and leave the encounter unchanged',()=>{
  const s=startEncounter(1987,false,0,true,'ocean')
  const before=structuredClone(s)
  const report=civilianReport(s,'G1')
  assert.deepEqual(report,{
    id:'G1',name:'Fjord',kind:'Cargo liner',job:'Under way',
    speed:'9.0 kn',range:'11.64 km from Sable'
  })
  assert.equal(civilianReport(s,'G2').kind,'Cargo liner')
  assert.equal(civilianReport(s,'G3').kind,'Tug')
  assert.deepEqual(s,before)
  const first=s.battle.convoy.members[0]
  Object.assign(first,{x:s.x+300,y:s.y-400,speed:5.17,job:'Waiting'})
  assert.deepEqual(civilianReport(s,'G1'),{...report,job:'Pacing',speed:'5.2 kn',range:'0.50 km from Sable'})
  assert.equal(report.job,'Under way')
  assert.equal(first.job,'Waiting')
})

test('report ignores private schedules, future activity, contacts and other group members',()=>{
  const hidden=()=>assert.fail('read beyond current public readings')
  const visible={id:'G2',name:'Bergen',kind:'liner',speed:1,job:'Engine trouble',x:3000,y:4000}
  const members=[{id:'G1',get job(){return hidden()}},{...visible,get future(){return hidden()}}]
  const convoy={members,get delay(){return hidden()},get service(){return hidden()}}
  const s={x:0,y:0,battle:{convoy},get contacts(){return hidden()},get seed(){return hidden()}}
  assert.deepEqual(civilianReport(s,'G2'),{
    id:'G2',name:'Bergen',kind:'Cargo liner',job:'Engine trouble',speed:'1.0 kn',range:'5.00 km from Sable'
  })
  assert.equal(civilianReport(s,'C04'),null)
  assert.equal(civilianReport({battle:{}},'G2'),null)
  assert.equal(civilianReport(null,'G2'),null)
})
