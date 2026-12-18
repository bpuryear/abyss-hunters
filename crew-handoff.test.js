import {battleAdvice} from './launch-panel.js'
import {warHint} from './captain-flow.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {startCareerPatrol} from './captain-patrol.js'
import {forecast,order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {record,encodeBattle,decodeBattle} from './single-check.js'
import {closingPatch,recentPatchNotice,reviewFrame} from './review.js'
import {watchEntries} from './watch-history.js'
import {updateCrew} from './patch-ui.js'
import {canViewFlight} from './flight-pass.js'

for(const choice of [null,'declinePatch','patch']){
  test('Break off opens with the hunt and survives the Tern report after '+(choice??'timeout'),()=>{
    const s=startCareerPatrol('raider',false,7)
    const inputs=[[0,'ocean207-2',0,'manual']],review=[reviewFrame(s)]
    const ui={},get=id=>ui[id]??={}
    function until(time){
      while(s.time<time&&!s.result){
        const expiry=closingPatch(s)
        step(s)
        respond(s)
        review.push(reviewFrame(s,expiry))
      }
      assert.equal(s.time,time)
    }
    function issue(key,value=null){
      if(key==='select')s.battle.selected=value
      else assert.equal(order(s,key,value),true,key)
      record(inputs,s,key,value)
      if(key==='patch')respond(s)
    }
    issue('survey','Sonar')
    until(12)
    issue('select','C05')
    issue('prepare','single')
    until(36)
    issue('fire')
    until(133)
    assert.equal(s.battle.lastOwn,126)
    issue('survey','Sonar')
    until(143)
    const kits=s.repairs
    assert.equal(updateCrew(s,forecast(s),get,get).left,1)
    assert.equal(ui.breakOff.hidden,true)
    assert.equal(ui.huntExits.hidden,true)
    if(choice)issue(choice)
    if(choice==='patch'){
      const before=structuredClone(s)
      for(const paused of [true,false]){
        updateCrew(s,forecast(s),get,get,undefined,paused)
        assert.equal(ui.crewTask.textContent,'Sable · Drive patch · 30 s'+(paused?' · Paused':''))
        assert.equal(ui.crewCost.textContent,'Auto 4 kn cap · pumps off · 9 kn order kept')
        assert.equal(ui.crewETA.textContent,'Helicopter overhead · Intent unknown.')
        assert.equal(ui.crewETA.title,'')
        assert.ok(!ui.viewFlight.hidden&&ui.breakOff.hidden&&ui.huntExits.hidden)
        assert.ok(ui.patch.hidden&&ui.declinePatch.hidden)
        assert.deepEqual(s,before)
      }
    }
    if(choice==='declinePatch'){
      assert.equal(order(s,'declinePatch'),false)
      const paused=decodeBattle(encodeBattle(s,inputs),'raider')
      assert.deepEqual(paused.state,s)
      assert.equal(recentPatchNotice(paused.state,paused.review),'Drive patch skipped · Kit kept')
      assert.equal(watchEntries(s,142,review).lines.some(line=>line.includes('patch skipped')),false)
    }

    const outcome=choice==='patch'?undefined:choice?'Drive patch skipped · Kit kept':'Drive patch timed out · Kit kept'
    function checkHunt(state,frames){
      const before=structuredClone(state)
      const expiry=recentPatchNotice(state,frames)
      assert.equal(expiry,outcome)
      const hint=warHint({career:{name:'Reid'},replay:{state,review:frames}})
      assert.match(hint,/Helicopter hunting submarines.*Break off for port/)
      assert.doesNotMatch(hint,/patch decision first|Decide in/)
      if(outcome)assert.equal(hint.split(outcome).length,2)
      else assert.ok(hint.includes('Drive patch · '+state.battle.patch.remaining+' s'))
      updateCrew(state,forecast(state),get,get,expiry)
      assert.deepEqual(state,before)
      assert.equal(ui.crewCall.hidden,false)
      assert.equal(ui.breakOff.hidden,false)
      assert.equal(ui.huntExits.hidden,false)
      assert.ok(ui.patch.hidden&&ui.declinePatch.hidden)
      assert.match(ui.crewTask.textContent,/Helicopter hunting/i)
      const detail=ui.crewCost.textContent+' '+ui.crewETA.textContent+' '+(ui.crewReceipt.hidden?'':ui.crewReceipt.textContent)
      if(outcome)assert.ok(detail.includes(outcome))
      const log=watchEntries(state,state.time,frames)
      const lines=log.lines.flatMap((line,i)=>/patch (skipped|timed out)/.test(line)?[[log.times[i],line]]:[])
      assert.deepEqual(lines,outcome?[[choice?143:144,outcome]]:[])
      if(choice==='patch'){
        assert.ok(detail.includes('Sable · Drive patch · '+state.battle.patch.remaining+' s'))
        assert.match(ui.crewETA.title,/Time left on Sable’s emergency patch/)
      }
      assert.equal(state.repairs,kits-Number(choice==='patch'))
    }
    until(144)
    checkHunt(s,review)
    until(145)
    const report=s.battle.reports166[0]
    assert.deepEqual([report.id,report.time],['C06',145])
    checkHunt(s,review)
    const restored=decodeBattle(encodeBattle(s,inputs),'raider')
    assert.deepEqual(restored.state,s)
    checkHunt(restored.state,restored.review)
    const switched=structuredClone(restored.state)
    const helm=boat=>[boat.targetHeading,boat.targetSpeed,boat.targetDepth,boat.battle.guided]
    assert.ok(order(switched,'selectExit'))
    assert.notEqual(switched.goal.name,s.goal.name)
    assert.deepEqual(switched.battle.flight,s.battle.flight)
    assert.deepEqual(helm(switched),helm(s))
    assert.ok(order(switched,'breakOff'))
    assert.equal(order(restored.state,'breakOff'),true)
    updateCrew(restored.state,forecast(restored.state),get,get)
    assert.ok(ui.breakOff.hidden&&!ui.huntExits.hidden)
    assert.match(ui.crewCost.textContent,/Hold fire until port/)
    if(outcome){
      const replacement=structuredClone(s)
      replacement.battle.lastOwn=s.time
      assert.equal(recentPatchNotice(replacement,review),undefined)
      until(choice?149:150)
      assert.ok(!warHint({career:{name:'Reid'},replay:{state:s,review}}).includes(outcome))
      assert.equal(recentPatchNotice(s,review),undefined)
      const old=watchEntries({...s,log:[],logTimes:[]},s.time,review)
      assert.equal(old.lines.filter(line=>line===outcome).length,1)
    }
  })
}

test('The flight report stays visible during Evade and becomes observable after the pass',()=>{
  const s=startCareerPatrol('wolf',false,7)
  const ui={},get=id=>ui[id]??={}
  function until(time,notice){
    while(s.time<time&&!s.result){
      step(s)
      respond(s)
    }
    assert.equal(s.time,time)
    const before=structuredClone(s)
    updateCrew(s,forecast(s),get,get,notice)
    assert.deepEqual(s,before)
  }
  while(!s.battle.seen164.C04){
    assert.ok(s.time<48)
    assert.ok(order(s,'survey','Sonar'))
    until(s.time+12)
  }
  s.battle.selected='C04'
  assert.ok(order(s,'prepare','single'))
  until(s.time+4)
  assert.ok(order(s,'fire'))
  function assessment(text){
    assert.ok(!ui.crewReceipt.hidden&&ui.viewFlight.hidden)
    assert.equal(ui.crewReceipt.textContent,text)
    const {alert,lines}=battleAdvice(s)
    assert.match(alert.title,/Incoming torpedo|Sable evading/)
    assert.equal(lines.filter(line=>line===text).length,1)
    assert.equal(warHint({career:{name:'Reid'},replay:{state:s}}).split(text).length,2)
  }
  until(135)
  assert.ok(ui.crewReceipt.hidden)
  until(136)
  assessment('Helicopter overhead · Intent unknown.')
  until(143)
  assessment('Helicopter overhead · Intent unknown.')
  const routine='Fleet · Routine helicopter passage · No change to orders.'
  until(144)
  assessment(routine)
  until(149)
  assert.equal(ui.evade.hidden,false)
  assert.doesNotMatch(ui.crewCost.textContent,/keeps time paused/)
  updateCrew(s,forecast(s),get,get,null,true)
  assert.match(ui.crewCost.textContent,/Evade keeps time paused/)
  assert.ok(ui.huntExits.hidden)
  assert.ok(ui.viewFlight.hidden)
  assert.ok(order(s,'evade'))
  updateCrew(s,forecast(s),get,get,null,true)
  assert.match(ui.crewTask.textContent,/Sable evading.*Paused/)
  assert.doesNotMatch(ui.crewCost.textContent,/keeps time paused/)
  until(153)
  assessment(routine)
  assert.doesNotMatch(ui.crewTask.textContent,/Paused/)
  assert.ok(ui.viewFlight.hidden)
  assert.doesNotMatch(ui.crewTask.textContent,/missed/)
  until(154,'Patch notice')
  assert.match(ui.crewTask.textContent,/Torpedo missed Sable/)
  assert.match(ui.crewCost.textContent,/40s left/)
  assert.match(ui.crewReceipt.textContent,/Routine helicopter passage.*Patch notice/)
  assert.equal(ui.viewFlight.hidden,false)
  assert.ok(ui.evade.hidden&&ui.breakOff.hidden&&ui.huntExits.hidden)
  // Presentation-only variant. This seed's actual flight is routine.
  const hunt=structuredClone(s)
  hunt.battle.flight.phase='hunt'
  updateCrew(hunt,forecast(hunt),get,get)
  assert.match(ui.crewTask.textContent,/Helicopter hunting/)
  assert.equal(ui.breakOff.hidden,false)
  assert.equal(ui.huntExits.hidden,false)
  assert.ok(ui.evade.hidden)
  assert.match(ui.crewReceipt.textContent,/Torpedo missed Sable.*40s left/)
  until(180)
  assert.equal(ui.viewFlight.hidden,false)
  assert.doesNotMatch(ui.crewReceipt.textContent,/departed|Patch notice/)
  until(181)
  assert.ok(ui.viewFlight.hidden)
  assert.match(ui.crewReceipt.textContent,/Helicopter departed/)
  until(189)
  assert.ok(ui.crewReceipt.hidden)
  assert.match(ui.crewCost.textContent,/5s left/)
  until(194)
  assert.ok(ui.crewCall.hidden)
})

for(const [seed,contact,fire,report] of [
  [7,12,38,'Fleet · Helicopter hunting submarines · Resolve the patch decision first.'],
  [8,48,52,'Fleet · Routine helicopter passage · No change to orders.'],
  [10,24,38,'Helicopter departed · Fleet reports recall to another group.']
]){
  test('A pending patch keeps the public flight report through reload · seed '+seed,()=>{
    const s=startCareerPatrol('raider',false,seed)
    const inputs=[[0,'ocean207-2',0,'manual']]
    const ui={},get=id=>ui[id]??={}
    function until(time){
      while(s.time<time&&!s.result){
        step(s)
        respond(s)
      }
      assert.equal(s.time,time)
    }
    function issue(key,value=null){
      if(key==='select')s.battle.selected=value
      else assert.ok(order(s,key,value),key)
      record(inputs,s,key,value)
    }
    while(s.time<contact){
      issue('survey','Sonar')
      until(s.time+12)
    }
    issue('select','C05')
    issue('prepare','single')
    until(fire)
    issue('fire')

    function check(state,receipt){
      const before=structuredClone(state)
      const offer=updateCrew(state,forecast(state),get,get)
      assert.deepEqual(state,before)
      assert.ok(offer)
      const hint=warHint({career:{name:'Reid'},replay:{state}})
      assert.ok(hint.includes('patch · Decide in '+offer.left+' s'))
      assert.doesNotMatch(hint,/Break off|Evade within/)
      if(receipt){
        assert.ok(hint.includes(receipt))
        assert.ok(hint.indexOf('Decide in')<hint.indexOf(receipt))
      }else assert.doesNotMatch(hint,/Helicopter/)
      assert.deepEqual(state,before)
      assert.equal(ui.crewCall.hidden,false)
      assert.ok(ui.crewTask.textContent.endsWith('Decide in '+offer.left+'s'))
      assert.equal(ui.patch.hidden,false)
      assert.equal(ui.declinePatch.hidden,false)
      assert.ok(ui.breakOff.hidden&&ui.huntExits.hidden)
      assert.equal(ui.viewFlight.hidden,!canViewFlight(state))
      assert.equal(ui.crewReceipt.hidden,!receipt)
      if(receipt){
        const visible=canViewFlight(state)
        assert.equal(ui.crewReceipt.textContent,receipt+(visible?' · Pause first to inspect':''))
        updateCrew(state,forecast(state),get,get,undefined,true)
        assert.equal(ui.crewReceipt.textContent,receipt+(visible?' · View stays paused':''))
        assert.deepEqual(state,before)
      }
    }
    // Seed 8 takes the hit after the helicopter arrives.
    for(const time of seed===8?[143,144]:[135,136,143,144]){
      until(time)
      const receipt=time<136?null:time<144?'Helicopter overhead · Intent unknown.':report
      check(s,receipt)
      const restored=decodeBattle(encodeBattle(s,inputs),'raider')
      assert.deepEqual(restored.state,s)
      check(restored.state,receipt)
    }
  })
}

for(const [boat,target] of [['wolf','C04'],['raider','C05']])for(const seed of [7,8,10]){
  test(boat+' keeps Fleet reports during '+(boat==='wolf'?'Sonar uncertainty':'escort withdrawal')+' seed '+seed,()=>{
    const escort=boat==='raider'
    const s=startCareerPatrol(boat,false,seed),ui={},get=id=>ui[id]??={}
    function until(t){while(s.time<t){step(s);respond(s)}}
    while(!s.battle.seen164[target]){
      assert.ok(s.time<48)
      assert.ok(order(s,'survey','Sonar'))
      until(s.time+12)
    }
    s.battle.selected=target
    until(68)
    assert.ok(order(s,'prepare','single'))
    until(72)
    assert.ok(order(s,'fire'))
    for(const t of [135,136,143,144,149,150,151,152,...(escort?[161,162,169,170]:[158])]){
      until(t)
      if(escort&&t===150)assert.ok(order(s,'breakOff'))
      const before=structuredClone(s)
      updateCrew(s,forecast(s),get,get)
      const {alert,lines}=battleAdvice(s)
      const confirmed=!escort&&t>=150&&seed===7
      const flight=t<136||seed===10&&t>=152?'':t<144?'Helicopter overhead · Intent unknown.':
        seed===10?'Helicopter departed · Fleet reports recall to another group.':
          'Fleet · Routine helicopter passage · No change to orders.'
      const chart=ui.crewCall.hidden?'':[ui.crewTask,ui.crewCost,ui.crewReceipt].filter(el=>!el.hidden).map(el=>el.textContent).join(' · ')
      for(const text of [chart,[alert?.title,...lines].join(' '),warHint({career:{name:'Reid'},replay:{state:s}})]){
        if(flight)assert.equal(text.split(flight).length,2,text)
        else assert.doesNotMatch(text,/Helicopter/i)
        if(t<144)assert.doesNotMatch(text,/recall|routine helicopter/i)
        if(escort){
          if(t<162)assert.ok(text.includes(t<150?'Depth charges · '+(162-t)+'s':'Breaking off · '+(162-t)+'s'),text)
          else if(t<170)assert.match(text,/Near miss/)
          else assert.doesNotMatch(text,/Near miss/)
        }else if(t<150)assert.match(text,/Possible torpedo/)
        else if(confirmed)assert.match(text,/Incoming torpedo/)
        else if(t<158)assert.match(text,/Warning ended/)
      }
      if(escort)assert.equal(alert?.action,t<150?'breakOff':undefined)
      assert.equal(!ui.evade.hidden,confirmed)
      assert.equal(!ui.viewFlight.hidden,!confirmed&&canViewFlight(s))
      assert.deepEqual(s,before)
    }
  })
}
