import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadCaptain,saveWar} from './captain-save.js'
import {warService,returnDamage} from './captain-flow.js'
import {startCareerPatrol,startWarPatrol} from './captain-patrol.js'
import {order,step} from './sim.js'
import {inside} from './battle.js'
import {respond} from './combat-watch.js'
import {record} from './single-check.js'
import {availableOrders,tourOver,warReport} from './war-patrol.js'

const breach=readFileSync(new URL('./docs/evidence/patch-water/before.json',import.meta.url),'utf8')

function advance(s,time){
  while(s.time<time&&!s.result){
    step(s)
    if(!s.result)respond(s)
  }
  assert.equal(s.time,time)
}

for(const [action,end,kits,faults,hours] of [
  ['patch',1300,1,0,3],
  ['pump',2476,0,1,5],
  [null,726]
]){
  test('Reid Drive breach through Continue · '+(action??'no intervention'),()=>{
    let raw=breach
    const storage={getItem:()=>raw,setItem:(_,data)=>raw=data}
    const {career,replay:{state:s,inputs}}=loadCaptain(storage)
    function checkpoint(state,commands,previous=[]){
      assert.ok(saveWar(career,previous,state,commands,raw,storage).ok)
      const slot=loadCaptain(storage)
      if(!state.result)assert.deepEqual(slot.replay.state,state)
      return slot
    }
    function issue(key,value=null){
      record(inputs,s,key,value)
      assert.notEqual(order(s,key,value),false)
      if(key==='patch')respond(s)
    }

    assert.equal(s.time,143)
    if(action)issue(action)
    // Keep the live patrol uninterrupted and run each restored watch to the next boundary.
    let restored
    for(const time of [144,145,173]){
      advance(s,time)
      if(restored){
        advance(restored,time)
        assert.deepEqual(restored,s)
      }
      restored=checkpoint(s,inputs).replay.state
      const sonar=restored.battle.reports166.filter(r=>r.station==='Sonar'&&r.time===145)
      assert.deepEqual(sonar.map(r=>r.name),time<145?[]:['Tern'])
    }
    if(action){
      issue('breakOff')
      issue('heading',19)
      restored=checkpoint(s,inputs).replay.state
      if(action==='pump'){
        const played=readFileSync(new URL('./docs/evidence/reid-yard/173.json',import.meta.url),'utf8').trim()
        assert.equal(raw,played)
      }
      while(!inside(s)&&s.time<end)advance(s,s.time+1)
      assert.ok(inside(s))
      advance(restored,s.time)
      assert.deepEqual(restored,s)
      issue('speed',0)
      order(restored,'speed',0)
    }
    advance(s,end)
    advance(restored,end)
    assert.deepEqual(restored,s)
    assert.equal(s.result,action?'win':'loss')
    const port=checkpoint(s,inputs)
    assert.deepEqual(port.reports,[warReport(s)])
    const [report]=port.reports
    if(!action){
      assert.equal(report.exit,null)
      assert.equal(report.service,undefined)
      assert.ok(tourOver(port.reports))
      return
    }

    assert.equal(report.exit,'East exit')
    assert.deepEqual(report.sunk,[])
    assert.deepEqual(report.damaged,['C05'])
    const yard=report.service
    const text=warService(yard,false,false,report.repairBays)
    if(action==='patch')assert.ok(text.includes('Inspection (2 h) · replace 1 repair kit (1 h)'))
    else assert.ok(text.includes('Inspection (2 h) · Drive repairs (3 h)'))
    assert.doesNotMatch(text,/Helm repairs|Trim repairs/)
    assert.deepEqual([yard.kits,yard.faults,yard.points,yard.seconds,yard.delay],[kits,faults,0,hours*3600,0])
    assert.equal(yard.arrived,559)
    assert.deepEqual([yard.ammo,yard.stock,yard.reload],[5,[2,2,1],false])
    assert.deepEqual(availableOrders(report.sunk,report),['wolf','sweep'])
    const next=startWarPatrol(port,'wolf')
    const continued=checkpoint(next,[[0,'ocean207-2',0,'manual']],port.journal)
    assert.deepEqual(continued.reports,port.reports)
    const {battle:b,repairs}=continued.replay.state
    assert.deepEqual([b.career.mission,b.own.drive,repairs,b.ammo,b.wake.stock],['wolf',0,2,5,[2,2,1]])
  })
}

test('mixed yard work names each damaged bay once and keeps the historical total',()=>{
  const s=startCareerPatrol('raider')
  s.result='win'
  s.hull=97.3
  s.repairs=0
  s.battle.own.helm=2
  s.battle.own.trim=1
  s.battle.vlsSpent=true
  const {service,repairBays}=warReport(s)
  assert.deepEqual(repairBays,['Helm','Trim'])
  assert.equal(service.seconds,7200+(100-s.hull)*1800+2*3600+3*10800+7200)
  assert.ok(!('repairBays' in service))
  const html=warService(service,false,false,repairBays)
  assert.ok(html.includes('Helm and Trim repairs (9 h)'))
  assert.ok(html.includes('reload VLS (2 h)'))
  assert.doesNotMatch(html,/Drive/)
})

test('A pump order alone does not establish containment or a Drive fault',()=>{
  const s=startCareerPatrol('raider')
  s.result='win'
  const b=s.battle
  b.own.helm=2
  b.own.trim=1
  b.pumping=true
  const report=warReport(s)
  assert.equal(returnDamage(report),'Helm and Trim leaks · Pumps on · Water 0% rising · 4 kn limit')
  assert.ok(!('atReturn' in report.service))
  delete b.pumping
  assert.equal(returnDamage(warReport(s)),'Helm and Trim leaks · Water 0% rising')
  b.own.helm=b.own.trim=0
  assert.equal(returnDamage(warReport(s)),'')
})

test('Water held above zero differs from residual water after the last leak closes',()=>{
  const s=startCareerPatrol('raider')
  s.result='win'
  const b=s.battle
  b.own.drive=2
  b.own.water=240
  b.pumping=true
  assert.equal(returnDamage(warReport(s)),'Drive leak · Pumps holding water at 40% · 4 kn limit')
  b.own.drive=1
  assert.equal(returnDamage(warReport(s)),'Drive leak · Pumps on · Water 40% falling · 4 kn limit')
  b.own.drive=0
  b.pumping=false
  b.own.water=1
  assert.equal(returnDamage(warReport(s)),'No open leaks · Water <1% falling')
  s.result='loss'
  assert.equal(returnDamage(warReport(s)),'')
})
