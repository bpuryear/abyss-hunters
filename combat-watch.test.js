import test from 'node:test'
import assert from 'node:assert/strict'
import {assignWatch,respond,crewReadout,shotAt,renderWatch} from './combat-watch.js'
import {newTheatre} from './breakwater.js'
import {sortie,step,order} from './sim.js'
import {prepareCrossing} from './crossing.js'
import {waterPreview} from './damage-sheet.js'

const single=()=>prepareCrossing(sortie(newTheatre(1987,2),0))
function until(s,time){
  while(!s.result&&s.time<time){
    step(s)
    respond(s)
  }
  assert.equal(s.time,time)
}

test('standing orders belong to a live Single battle and can be withdrawn',()=>{
  const s=sortie(newTheatre(1987,2),0)
  assert.equal(assignWatch(s,'pump'),false)
  prepareCrossing(s)
  assert.equal(assignWatch(s,'other'),false)
  assert.ok(assignWatch(s,'pump'))
  assert.ok(assignWatch(s,'hold'))
  until(s,75)
  assert.ok(!s.battle.pumping)
  assert.equal(s.repairs,2)
  until(s,243)
  assert.equal(s.result,'loss')
  assert.equal(assignWatch(s,'patch'),false)
})

test('a standing patch spends one kit and changes the live outcome only once',()=>{
  const s=single(),b=s.battle
  assert.ok(assignWatch(s,'patch'))
  until(s,74)
  assert.equal(s.repairs,2)
  until(s,75)
  assert.equal(b.watchJob,'hold')
  assert.equal(b.patch.remaining,30)
  assert.equal(s.repairs,1)
  assert.match(crewReadout(s),/helm/i)
  const snapshot=structuredClone(s)
  const preview=waterPreview(s)
  respond(s)
  assert.deepEqual(s,snapshot)
  until(s,135)
  assert.deepEqual(b.own,preview.own)
  assert.equal(b.own.water,0)
  assert.equal(assignWatch(s,'patch'),false)
  until(s,159)
  assert.equal(b.own.trim,1)
  assert.equal(s.repairs,1)
  until(s,243)
  assert.equal(s.result,null)
  assert.equal(b.own.water,84)
})

test('pumping does not toggle off on repeat and a consumed order cannot rearm itself',()=>{
  const s=single()
  assert.ok(assignWatch(s,'pump'))
  until(s,75)
  assert.ok(s.battle.pumping)
  const stopped=structuredClone(s)
  assert.ok(order(stopped,'pump'))
  until(stopped,159)
  assert.ok(!stopped.battle.pumping)
  assert.equal(stopped.battle.own.water,84)
  assert.ok(assignWatch(s,'pump'))
  until(s,159)
  assert.ok(s.battle.pumping)
  assert.equal(s.battle.watchJob,'hold')
  assert.equal(s.repairs,2)
  assert.equal(s.battle.own.water,0)
})

test('a manual repair cancels queued work, even before another incident',()=>{
  const s=single()
  until(s,100)
  assert.ok(assignWatch(s,'patch'))
  order(s,'repair')
  until(s,101)
  assert.equal(s.battle.watchJob,'hold')
  assert.match(s.battle.watchNote,/cancel/i)
  assert.equal(assignWatch(s,'pump'),false)
  assert.equal(assignWatch(s,'patch'),false)
  until(s,159)
  assert.equal(s.repairing,1)
  assert.equal(s.battle.own.trim,1)
  until(s,160)
  assert.equal(s.battle.own.helm,0)
  assert.equal(s.battle.patch,undefined)
  assert.equal(s.repairs,1)
})

test('the crew declines a lethal final tick without spending a kit or retrying',()=>{
  const s=single()
  until(s,158)
  const m=s.battle.own
  // Isolate the boundary. The next incident follows one tick of existing leakage.
  m.water=509
  m.rooms=[154,200,155]
  assert.ok(assignWatch(s,'patch'))
  step(s)
  assert.equal(respond(s),'crewCancel')
  assert.equal(m.water,510)
  assert.match(s.battle.watchNote,/unsafe/i)
  assert.equal(s.battle.watchJob,'hold')
  assert.equal(s.repairs,2)
  assert.deepEqual(waterPreview(s),{lost:30})
  until(s,189)
  assert.equal(s.result,'loss')
  assert.equal(s.repairs,2)
  const empty=single()
  empty.repairs=0
  assert.equal(assignWatch(empty,'patch'),false)
})

test('camera phases use public event time and preserve the displayed state',()=>{
  const frames=[
    [-13,'Departure','quarter',null],[-12,'Sable','beam',null],[-8,'Sable','beam',null],
    [-7,'Contact','quarter','public'],[-1,'Contact','quarter','public'],
    [0,'Impact','quarter','public'],[4,'Impact','quarter','public'],
    [5,'Aftermath','beam','public'],[9,'Aftermath','beam','public'],
    [10,'Return','low',null],[12,'Return','low',null],[13]
  ]
  for(const [offset,title,angle,id] of frames){
    const s={time:100+offset,contacts:[{id:'public',hit:offset<0?-100:100}],
      battle:{lastOwn:-100,selected:'other',committed:offset<0?'public':null,
        pending:offset<0?100:0,lastEvent:offset<0?null:'public'}}
    const before=structuredClone(s)
    assert.deepEqual(shotAt(s),title?{title,angle,id,stamp:100}:undefined)
    assert.deepEqual(s,before)
    s.contacts=[]
    assert.equal(shotAt(s),undefined)
  }
})

test('a public crew event takes camera priority for exactly five seconds',()=>{
  const s={time:100,contacts:[{id:'public',hit:100}],battle:{lastOwn:100,lastEvent:'public'}}
  for(;s.time<105;s.time++)assert.deepEqual(shotAt(s),{id:null,angle:'beam',title:'Sable hit',stamp:100})
  assert.equal(shotAt(s).title,'Aftermath')
})

function watchPlan(s){
  const elements={}
  const get=id=>elements[id]??={setAttribute(){}}
  renderWatch(s,get,get,false)
  return get('watchPlan').textContent
}

test('watch plan follows current crew work after the one-shot order clears',()=>{
  for(const job of ['pump','patch']){
    const s=single()
    assert.match(watchPlan(s),/Manual response/)
    assignWatch(s,job)
    assert.match(watchPlan(s),/Next breach/)
    until(s,74)
    step(s)
    assert.equal(respond(s),'crewStart')
    assert.equal(respond(s),undefined)
    if(job==='pump'){
      assert.match(watchPlan(s),/Pumps on/)
      order(s,'pump')
    }else{
      assert.match(watchPlan(s),/Crew occupied/)
      until(s,105)
    }
    assert.match(watchPlan(s),/Manual response/)
    assert.ok(s.battle.watchNote)
  }
})

test('an accepted manual job cancels queued work immediately, even on an incident tick',()=>{
  for(const job of ['patch','repair']){
    const s=single()
    until(s,75)
    assert.ok(assignWatch(s,'pump'))
    order(s,job)
    assert.equal(respond(s),'crewCancel')
    assert.equal(respond(s),undefined)
    assert.equal(s.battle.watchJob,'hold')
    assert.equal(s.repairs,1)
    assert.ok(!s.battle.pumping)
    assert.match(watchPlan(s),/Crew occupied/)
  }
})

test('desk labels the camera independently of roster selection',()=>{
  const s=single(),elements={}
  const get=id=>elements[id]??={setAttribute(){}}
  s.battle.selected='C05'
  renderWatch(s,get,get,true,'C04')
  assert.equal(get('shotEvent').textContent,'View · Petrel')
  renderWatch(s,get,get,true,null)
  assert.equal(get('shotEvent').textContent,'View · Sable')
  assert.equal(s.battle.selected,'C05')
})

test('Incident, view and clock stay readable without automatic camera changes',()=>{
  const s=single()
  until(s,75)
  const before=structuredClone(s)
  const elements={}
  const get=id=>elements[id]??={setAttribute(k,v){this[k]=String(v)}}
  for(const [auto,reduced] of [[true,false],[true,true],[false,true],[false,false]]){
    renderWatch(s,get,get,auto,null,reduced)
    assert.equal(get('shotTitle').textContent,'Sable hit')
    assert.equal(get('shotTime').textContent,'01:15')
    assert.equal(get('shotEvent').textContent,'View · Sable')
    assert.equal(get('director').disabled,reduced)
    assert.equal(get('director')['aria-pressed'],String(auto&&!reduced))
    if(reduced)assert.match(get('director').textContent,/Reduced motion/)
  }
  assert.deepEqual(s,before)
})
