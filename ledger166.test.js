import test from 'node:test'
import assert from 'node:assert/strict'
import {appendReport,reportRows} from './ledger166.js'

test('Report snapshots stay independent of the world and of display edits',()=>{
  const s={time:12,battle:{},get contacts(){throw Error('World read')}}
  assert.deepEqual(reportRows(s),[])
  assert.deepEqual(s.battle,{})
  const card={id:'A',name:'Kelda',x:14,y:-2,secret:42}
  appendReport(s,'Visual',card)
  card.x=42
  card.name='changed'
  reportRows(s)[0].y=123
  s.time=191
  const snapshot={id:'A',name:'Kelda',time:12,station:'Visual',x:14,y:-2}
  assert.deepEqual(reportRows(s),[{...snapshot,age:179,expired:false}])
  s.time++
  assert.deepEqual(reportRows(s),[{...snapshot,age:180,expired:true}])
  assert.deepEqual(s.battle.reports166,[snapshot])
})

test('Each station recalls its own latest card for each ID, even after expiry',()=>{
  const s={time:0,battle:{}}
  const a={id:'A',name:'Kelda',x:12,y:1}
  appendReport(s,'Sonar',a)
  s.time=12
  appendReport(s,'Sonar',{...a,id:'B'})
  s.time=180
  appendReport(s,'Sonar',{...a,x:25})
  s.time=360
  appendReport(s,'Radar',{...a,x:38})
  assert.deepEqual(reportRows(s).map(r=>[r.id,r.x]),[['A',38],['B',12]])
  assert.deepEqual(reportRows(s,'Sonar').map(r=>[r.id,r.x,r.expired]),[['A',25,true],['B',12,true]])
  assert.deepEqual(reportRows(s,'Radar').map(r=>r.id),['A'])
  assert.deepEqual(reportRows(s,'Visual'),[])
  assert.deepEqual(reportRows(JSON.parse(JSON.stringify(s))),reportRows(s))
})

test('Report log retains the newest 64 awards including duplicates',()=>{
  const s={battle:{}}
  for(s.time=0;s.time<66;s.time++)appendReport(s,'Visual',{id:'A',name:'One',x:s.time,y:0})
  assert.deepEqual(s.battle.reports166.map(r=>r.time),Array.from({length:64},(_,i)=>65-i))
  assert.equal(reportRows(s).length,1)
})
