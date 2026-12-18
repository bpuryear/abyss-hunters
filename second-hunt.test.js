import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadCaptain} from './captain-save.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {warReport,displacement,tourOver} from './war-patrol.js'
import {returnDamage} from './captain-flow.js'

const seed=readFileSync(new URL('./docs/evidence/expired-sinking/wolf.json',import.meta.url),'utf8')
for(const [delay,evade,outcome] of [[0,false,'ended'],[4,true,'miss'],[4,false,'hit']]){
  test('Second hunt · follow-up after '+delay+' s, '+(evade?'evade':'hold')+' → '+outcome,()=>{
    const {state:s}=loadCaptain({getItem:()=>seed}).replay,b=s.battle
    function advance(seconds){
      while(seconds--&&!s.result){step(s);respond(s)}
    }
    for(let i=0;i<3;i++){
      order(s,'survey','Sonar')
      advance(12)
    }
    b.selected='C04'
    function launch(){
      order(s,'prepare','single')
      advance(4)
      order(s,'fire')
      advance(36)
    }
    launch()
    assert.equal(b.incoming.id,'incoming-88')
    assert.equal(b.incoming.orderId,b.weapon.id)
    advance(delay)
    launch()
    assert.equal(b.weapon.id,'order-'+(92+delay))
    assert.equal(b.incoming.orderId,'order-52')
    assert.equal(b.career.engagements[0].sunkAt,128+delay)
    assert.equal(b.incoming.phase,delay?'confirmed':'ended')
    if(evade)assert.ok(order(s,'evade'))
    order(s,'heading',20)
    advance(156-s.time)
    assert.equal(b.ammo,3)
    assert.equal(b.incoming.phase,outcome)
    assert.equal(b.incoming.damageId,outcome==='hit'?'damage-154':undefined)
    advance(1500)
    if(outcome!=='hit')assert.equal(warReport(s).incidents,undefined)
    assert.deepEqual([s.time,s.result],outcome==='hit'?[754,'loss']:[1272,'win'])
  })
}

for(const [source,end,exit] of [['hit',754,null],['repair',1287,'East exit']]){
  test('Second hunt · '+source+' checkpoint preserves both confirmed losses and the fate of Sable',()=>{
    const raw=readFileSync(new URL('./docs/evidence/second-breach/'+source+'.json',import.meta.url),'utf8')
    const {reports,replay:{state:s}}=loadCaptain({getItem:()=>raw})
    const b=s.battle
    assert.equal(b.incoming.orderId,'order-52')
    assert.equal(b.incoming.damageId,'damage-154')
    assert.equal(b.own.drive,1)
    assert.equal(b.ammo,3)
    assert.equal(s.repairs,exit?1:2)
    assert.equal(b.patch?.remaining,exit?15:undefined)
    while(!s.result&&s.time<=end){step(s);respond(s)}
    assert.equal(s.time,end)
    const report=warReport(s)
    const incidents=[{at:154,line:'Torpedo hit Sable'}]
    if(exit)incidents.push({at:184,line:'Breach sealed in Drive'})
    assert.deepEqual(report.incidents,incidents)
    assert.equal(report.loss,exit?undefined:'Flooding overwhelmed the crew.')
    assert.equal(report.exit,exit)
    assert.equal(report.hull,exit?100:0)
    assert.equal(returnDamage(report),'')
    const tour=[...reports,report]
    assert.deepEqual(tour.flatMap(r=>r.sunk),['C05','C04'])
    assert.equal(displacement(tour.flatMap(r=>r.sunk)),11600)
    assert.ok(tourOver(tour))
  })
}

test('Second hunt · pumps preserve both kits but leave Drive damaged at the final return',()=>{
  const raw=readFileSync(new URL('./docs/evidence/second-pumps/holding.json',import.meta.url),'utf8')
  const {reports,replay:{state:s}}=loadCaptain({getItem:()=>raw})
  assert.equal(s.time,184)
  assert.equal(returnDamage(warReport(s)),'')
  while(!s.result&&s.time<2500){step(s);respond(s)}
  assert.equal(s.time,2419)
  assert.equal(s.result,'win')
  assert.equal(s.repairs,2)
  assert.equal(s.battle.own.water,0)
  assert.equal(s.battle.own.drive,1)
  const report=warReport(s)
  assert.equal(report.hull,100)
  assert.equal(report.service,undefined)
  assert.equal(returnDamage(report),'At return · Drive damaged · Pumps holding · 4 kn limit')
  assert.deepEqual(report.incidents,[{at:154,line:'Torpedo hit Sable'}])
  assert.equal(displacement([...reports,report].flatMap(r=>r.sunk)),11600)
  assert.ok(tourOver([...reports,report]))
})
