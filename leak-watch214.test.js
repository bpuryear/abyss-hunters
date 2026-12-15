import {test} from 'node:test'
import assert from 'node:assert/strict'
import {integrity,waterReadout,leakWatch} from './integrity.js'
import {breachHistory} from './breach.js'

const boat=()=>({time:20,x:0,y:0,depth:60,heading:0,speed:0,hull:100,battle:{own:{...integrity(),drive:1}}})
const line=(s,closed)=>leakWatch(s,waterReadout(s.battle.own,s.repairing,s.battle.pumping),closed)

test('the exterior distinguishes holding an open leak from fixing the restriction',()=>{
  const s=boat(),m=s.battle.own
  assert.equal(line(s),'Drive leak · Water rising · speed limited')
  s.battle.pumping=true
  assert.equal(line(s),'Drive leak contained · speed limited')
  m.water=11
  assert.match(line(s),/Water falling/)
  s.battle.pumping=false
  s.repairing=30
  m.water=0
  assert.equal(line(s),'Drive leak contained · Sealing 30s · speed limited')
  m.drive=2
  assert.equal(line(s),'Drive leak · Water rising · Stabilizing 30s · speed limited')
  m.trim=1
  s.battle.priority=2
  assert.match(line(s),/2 leaks · Water rising · Sealing Trim 30s · speed limited · depth locked/)
  m.water=439
  assert.match(line(s),/^Critical water/)
  m.water=600
  assert.equal(line(s),undefined)
})

test('only a recent seal on a safe boat can replace ordinary exterior status',()=>{
  const s=boat(),m=s.battle.own
  const closed=[11,null,19]
  m.drive=0
  assert.equal(line(s,closed),'Trim sealed')
  m.water=3
  s.hull=75
  assert.equal(line(s,closed),'Trim sealed · Draining · Hull damaged')
  m.water=250
  assert.equal(line(s,closed),undefined)
  m.water=0
  s.damage='Grounding'
  assert.equal(line(s,closed),undefined)
  s.damage=''
  s.time=31
  assert.equal(line(s,closed),undefined)
  assert.equal(line(s),undefined)
})

test('old bubbles keep their birth strength while new ones respond to water flow',()=>{
  const s=boat(),h=breachHistory(),out=new Float32Array(27)
  function tick(){
    s.time++
    h.sample(s)
    h.profile(out)
    return out[0]
  }
  const open=tick()
  s.battle.pumping=true
  const held=tick()
  assert.ok(held>0&&held<open)
  s.battle.pumping=false
  assert.equal(tick(),open)
  s.repairing=30
  const partial=tick()
  assert.ok(partial>0&&partial<held)
  s.repairing=0
  s.battle.own.drive=0
  assert.equal(tick(),0)
  assert.deepEqual([out[3],out[6],out[9],out[12]],[partial,open,held,open])
  assert.equal(line(s,h.closed),'Drive sealed')
})

test('contained is a display label, never a closed or safe compartment',()=>{
  const m={...integrity(),drive:1}
  const held=waterReadout(m,30)
  assert.equal(held.label,'Contained')
  assert.equal(held.summary,'Contained · speed limited')
  assert.ok(held.urgent&&held.leak)
  assert.equal(waterReadout(m).label,'Leaking')
  assert.equal(waterReadout({...m,drive:2,water:450},0,true).label,'Critical')
})
