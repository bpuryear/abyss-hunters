import test from 'node:test'
import assert from 'node:assert/strict'
import {moss,until} from './test-support/moss.js'
import {reportRows} from './ledger166.js'
import {watchEntries} from './watch-history.js'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {archivedReportDue,reportEvent} from './report-events.js'

for(const station of ['Radar','Sonar',null]){
  test('Report boundary with '+(station??'no new request'),()=>{
    const s=startEncounter(1987,false,0,true,'ocean166-2','manual')
    assert.ok(order(s,'survey','Radar'))
    const events=[]
    while(s.time<193){
      if(station&&s.time===180)assert.ok(order(s,'survey',station))
      step(s)
      respond(s)
      const message=reportEvent(s)
      if(message)events.push([s.time,message])
    }
    assert.deepEqual(events,[[12,'Radar · Petrel reported'],[192,station==='Radar'?
      'Radar · Petrel renewed':station==='Sonar'?'Petrel expired · Sonar · Kelda reported':'Petrel · Report expired']])
  })
}

for(const mode of ['ocean164-0','ocean165-3'])for(const renew of [false,true]){
  test(mode+' · stop once on report arrival and '+(renew?'renewal':'expiry'),()=>{
    const s=startEncounter(145,false,0,true,mode,'manual')
    assert.ok(order(s,'survey','Visual'))
    const events=[]
    while(!s.result&&s.time<193){
      if(renew&&s.time===180)assert.ok(order(s,'survey','Visual'))
      const due=archivedReportDue(s)
      step(s)
      respond(s)
      const text=reportEvent(s,due)
      if(text)events.push([s.time,text])
    }
    assert.deepEqual(events,[[12,'Visual · Petrel reported'],[192,renew?'Visual · Petrel reported':'Petrel · report expired']])
  })
}

test('confirmed sinking retires only the interruption, keeping the expired report',()=>{
  const {s}=moss(true)
  until(s,191)
  const b=s.battle
  assert.equal(b.selected,'C05')
  assert.equal(b.career.engagements[0].sunkAt,72)
  const history=structuredClone(b.reports166)
  until(s,192)
  assert.equal(reportEvent(s),'')
  assert.equal(b.selected,null)
  assert.ok(!b.seen164.C05&&!b.reportUntil.C05)
  assert.deepEqual(b.reports166,history)
  assert.equal(reportRows(s)[0].expired,true)
  const {lines,times}=watchEntries(s,s.time)
  assert.equal(times[lines.indexOf('Kelda · report expired')],192)
})

test('a delivery at the same second still stops the run',()=>{
  for(const [station,message] of [['Radar','Radar · Petrel reported'],['Sonar','Sonar · Tern reported']]){
    const {s}=moss(true)
    until(s,180)
    assert.ok(order(s,'survey',station))
    until(s,192)
    assert.equal(reportEvent(s),message)
  }
})

test('only the expired contact’s published sinking can silence a live report loss',()=>{
  const {s}=moss(false)
  until(s,192)
  for(const record of [{id:'C04',sunkAt:72},{id:'C05',enemyAt:202},{id:'C05',sunkAt:193}]){
    s.battle.career.engagements=[record]
    assert.equal(reportEvent(s),'Kelda · Report expired')
  }
})

test('a live track still renews on its expiry tick',()=>{
  const {s}=moss(false)
  until(s,180)
  assert.ok(order(s,'survey','Sonar'))
  until(s,192)
  assert.equal(reportEvent(s),'Sonar · Kelda renewed')
  assert.equal(s.battle.reportUntil.C05,372)
})
