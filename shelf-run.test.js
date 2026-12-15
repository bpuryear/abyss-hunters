import test from 'node:test'
import assert from 'node:assert/strict'
import {shelf} from './shelf.js'
import {unpackGrid} from './relief-grid.js'
import {transect,startSection,advanceSection} from './shelf-run.js'

const flat=(z)=>transect({...shelf(),values:new Float32Array(648).fill(z)},0)
test('import preserves signed zero, gaps and shallow floors across the hull',()=>{
 const raw={...shelf(),values:Array(648).fill(-120),metadata:{POSITIVE:'up',GRID_UNIT:'m'}}
 const read=v=>{
   raw.values[8*36+18]=v
   return transect(unpackGrid(raw),25).column(0,20)
 }
 assert.equal(read(null).blocked,'Unknown coverage')
 assert.equal(read(0).blocked,'Land')
 assert.equal(read(10).blocked,'Land')
 assert.equal(read(-2).blocked,'Too shallow')
 assert.equal(read(-35).floor,35)
 assert.equal(read(-35).bay,2)
 assert.throws(()=>read('-35'))
})
test('pressure responds to shallow ground independently of procedural cutoff',()=>{
 const sec=flat(-35),s={...startSection(),depth:31,order:31,knots:0}
 advanceSection(s,sec)
 assert.equal(s.depth,30)
 assert.equal(s.order,31)
 assert.equal(s.hull,99.6)
 s.order=30
 advanceSection(s,sec)
 assert.equal(s.hull,99.6)
 assert.equal(s.battle.pressure.grounded,false)
})
test('pressure still damages a stationary boat in deep water',()=>{
 const sec=flat(-225),s={...startSection(),depth:195,order:195,knots:0}
 for(let i=0;i<89;i++)advanceSection(s,sec)
 assert.equal(s.hull,100)
 advanceSection(s,sec)
 assert.equal(s.hull,99.7)
})
test('shoals and missing data halt movement before invalid positions, reverse works',()=>{
 for(const y of [0,250]){
   const sec=transect(shelf(),y),s={...startSection(),order:0}
   while(!s.blocked&&s.t<250)advanceSection(s,sec)
   assert.equal(s.blocked,y?'Unknown coverage':'Too shallow')
   assert.equal(s.hull,100)
   const x=s.x
   assert.ok(sec.column(x,0).clearance>=0)
   advanceSection(s,sec)
   assert.match(s.message,/Select Astern/)
   s.knots=-8
   advanceSection(s,sec)
   assert.ok(s.x<x&&!s.blocked)
 }
})
