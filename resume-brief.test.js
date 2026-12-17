import {encodeBattle,decodeBattle} from './single-check.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {resumeBrief,replacementBrief} from './resume-brief.js'
import {order} from './sim.js'
import {clock} from './operations.js'

test('regional recap follows the published window and leaves the boat untouched',()=>{
  for(let i=0;i<4;i++){
    const s=startEncounter(1987,false,0,true,'ocean199-'+i)
    const {closes,opens}=s.battle.traffic
    for(const [time,expected] of [[closes-1,'East closes in 00:01'],[closes,'East reopens in '+clock(opens-closes)],[opens,'East open']]){
      s.time=time
      const before=structuredClone(s)
      assert.ok(resumeBrief(s).window.startsWith(expected))
      assert.deepEqual(s,before)
    }
  }
  assert.equal(resumeBrief(startEncounter(1987,false,0,true,'ocean160')),null)
})

test('saved orders reflect live work and exclude rejected speed changes',()=>{
  const s=startEncounter(1987,false,0,true,'ocean199-2')
  order(s,'speed',12)
  assert.match(resumeBrief(s).orders,/Speed 12 kn/)
  assert.notEqual(s.speed,12)
  order(s,'survey','Visual')
  assert.equal(resumeBrief(s).status,'East exit selected · Report in 12s')
  s.hull=90
  order(s,'repair')
  order(s,'speed',17)
  assert.match(resumeBrief(s).orders,/Speed 0 kn/)
  assert.match(resumeBrief(s).status,/Stay stopped/)
  s.battle.repairResume=true
  assert.match(resumeBrief(s).status,/16 kn queued/)
})

test('pending work keeps the accepted exit visible after a rejected change',()=>{
  const s=startEncounter(7,false,0,true,'ocean204-2','manual')
  for(const exit of ['East','West']){
    if(exit==='West')order(s,'selectExit')
    assert.equal(resumeBrief(s).status,exit+' exit selected · Assignment due 22:00')
  }
  order(s,'survey','Visual')
  assert.equal(resumeBrief(s).status,'West exit selected · Report in 12s')
  s.hull=90
  order(s,'repair')
  assert.equal(order(s,'selectExit'),false)
  const before=structuredClone(s)
  const brief=resumeBrief(s)
  assert.match(brief.status,/^West exit selected · Report in 12s · Repair/)
  assert.match(brief.window,/^East closes in 13:30 · Chart paused/)
  assert.deepEqual(s,before)
})

test('replacement distinguishes same-second saves by current exit and patrol length',()=>{
  const labels=new Set()
  for(const mode of ['ocean199-2','ocean207-2']){
    for(const west of [false,true]){
      const s=startEncounter(7,false,0,true,mode,'manual')
      s.battle.wake.automatic=true
      const inputs=[[0,mode,0,'manual']]
      if(west){
        assert.ok(order(s,'selectExit'))
        inputs.push([0,'selectExit',null])
      }
      assert.ok(order(s,'survey','Visual'))
      inputs.push([0,'survey','Visual'])
      const raw=encodeBattle(s,inputs)
      const brief=replacementBrief(s)
      assert.equal(brief.mode,mode==='ocean207-2'?'Long patrol':'Open ocean')
      assert.equal(brief.status,(west?'West':'East')+' exit selected · Report in 12s')
      assert.match(brief.orders,/Manual helm .*Speed .*Depth/)
      assert.deepEqual(replacementBrief(decodeBattle(raw).state),brief)
      assert.equal(encodeBattle(s,inputs),raw)
      labels.add(brief.mode+' '+brief.status)
    }
  }
  assert.equal(labels.size,4)
  assert.equal(replacementBrief(startEncounter(7,false,0,true,'ocean160')),null)
})

test('spoken comparisons lead with distinct outcomes once, retaining jobs and remapped controls',()=>{
  const make=()=>startEncounter(7,false,0,true,'ocean204-2','manual')
  const due=make(),expired=make(),complete=make()
  expired.battle.expiredAt=1320
  complete.battle.secured=true
  const states=[[due,'Assignment due 22:00'],[expired,'Assignment expired'],[complete,'Assignment complete']]
  for(const [s,label] of states){
    const visible=resumeBrief(s,'P')
    for(const [peer] of states){
      const spoken=resumeBrief(s,'P',peer)
      if(peer===s)assert.deepEqual(spoken,visible)
      else{
        assert.equal(spoken.lead,label)
        assert.equal(spoken.status,'East exit selected')
        assert.doesNotMatch(spoken.window,/Assignment/)
        assert.match(spoken.window,/P to resume$/)
      }
    }
    assert.deepEqual(resumeBrief(s,'P',startEncounter(1987,false,0,true,'ocean199-2')),visible)
    assert.deepEqual(resumeBrief(s,'P'),visible)
  }
  const other=structuredClone(expired)
  expired.battle.observation={until:expired.time+7}
  for(const [s,peer] of [[other,expired],[expired,other]])assert.deepEqual(resumeBrief(s,'P',peer),resumeBrief(s,'P'))
  const pending=resumeBrief(expired,'P',due)
  assert.equal(pending.status,'East exit selected · Report in 7s')
  assert.equal(pending.lead,'Assignment expired')
  assert.doesNotMatch(pending.window,/Assignment/)
})
