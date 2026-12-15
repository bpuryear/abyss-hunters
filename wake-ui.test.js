import test from 'node:test'
import assert from 'node:assert/strict'
import {updateWake,wakePanel} from './wake-ui.js'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'

function play(card){
  const run={card,start:0,span:6,windows:[1,2,3],notes:[null,null,null]}
  const s={time:0,battle:{wake:{run},pending:18}}
  const fields={}
  const get=id=>fields[id]??={
    dataset:{},style:{setProperty(){}},firstElementChild:{},
    classList:{toggle(){}},
    setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]}
  }
  function draw(time,paused=false){
    s.time=time
    const before=structuredClone(s)
    updateWake(s,get,get,paused,false)
    assert.deepEqual(s,before)
    return fields
  }
  return {s,run,draw}
}

test('beat input opens only in the bright band and closes on pause or expiry',()=>{
  const {draw}=play(1)
  assert.match(wakePanel({card:1,stock:[3,2,1]}),/Early, late and repeated presses are ignored/)
  for(const [time,paused,label,disabled] of [
    [0,false,'Wait',true],
    [1,false,'Pulse F',false],
    [1,true,'Paused',true],
    [2,false,'Pulse F',false],
    [3,false,'Missed',true],
    [6,false,'Wait',true],
    [8,false,'Pulse F',false]
  ]){
    const {beat}=draw(time,paused)
    assert.equal(beat.textContent,label)
    assert.equal(beat.disabled,disabled)
  }
})

test('the beat HUD shows progress and preserves feedback through pause',()=>{
  const {run,draw}=play(1)
  assert.equal(draw(0).wakeBenefit.textContent,'2 to hold · 3 for full lock')
  assert.match(draw(0).notes.innerHTML,/^0\/3 .*current/)
  for(let i=0;i<3;i++){
    const time=i*run.span+run.windows[i]
    assert.equal(draw(time).beat.textContent,'Pulse F')
    run.notes[i]=true
    const ui=draw(time)
    assert.equal(ui.wakeRun.dataset.beat,'hit')
    assert.equal(ui.beat.textContent,'Pulse OK')
    assert.equal(ui.beat.disabled,true)
    assert.equal(ui.wakeBenefit.role,'status')
    assert.equal(ui.wakeBenefit.textContent,['1 more to hold · 2 for full','Held · 1 for full lock','Full lock'][i])
    const marks=ui.notes.innerHTML
    assert.equal(marks.match(/✓/g).length,i+1)
    assert.ok(marks.startsWith((i+1)+'/3'))
    assert.equal(draw(time,true).beat.textContent,'Paused')
    assert.equal(ui.notes.innerHTML,marks)
  }
})

test('the HUD drops the perfect score goal as soon as a beat is missed',()=>{
  const {draw,run}=play(1)
  assert.equal(draw(3).wakeBenefit.textContent,'Both needed to hold')
  run.notes[1]=true
  assert.equal(draw(8).wakeBenefit.textContent,'1 more to hold')
  run.notes[2]=true
  assert.equal(draw(15).wakeBenefit.textContent,'Track held')
})

test('missing the first sweep then earning two beats keeps the HUD and result consistent',()=>{
  const {s,draw}=play(1)
  Object.assign(s,startEncounter(1987,false,0,true,'ocean'))
  assert.ok(order(s,'card',1))
  assert.ok(order(s,'fire'))
  const run=s.battle.wake.run
  const expired=run.start+run.windows[0]+2
  for(let i=0;i<run.span*3;i++){
    const ui=draw(s.time)
    if(s.time>=expired){
      assert.doesNotMatch(ui.wakeBenefit.textContent,/full|perfect/i)
      if(!ui.beat.disabled)assert.ok(order(s,'beat',null))
    }
    step(s)
  }
  assert.deepEqual(run.notes,[null,true,true])
  const {wakeResult,watchEvent}=draw(s.time)
  assert.equal(wakeResult.hidden,false)
  assert.match(wakeResult.textContent,/Damaged\s+\/\s+Echo · 2\/3 · Track held$/)
  assert.equal(watchEvent.firstElementChild.textContent,'Echo · 2/3 · Track held')
})

test('expired, missed and upcoming sweeps are distinct even with no recorded input',()=>{
  const {run,draw}=play(1)
  const ui=draw(3)
  assert.equal(ui.wakeRun.dataset.beat,'miss')
  assert.equal(ui.beat.textContent,'Missed')
  assert.equal(ui.notes['aria-label'],'0 of 3 beats earned. miss, next, next')
  assert.equal(draw(6).notes['aria-label'],'0 of 3 beats earned. miss, current, next')
  run.notes[1]=false
  assert.equal(draw(6).wakeBenefit.textContent,'Contact lost')
  assert.equal(ui.notes['aria-label'],'0 of 3 beats earned. miss, miss, next')
})

test('bonus previews show cumulative potential rewards before resolution',()=>{
  for(const [card,text] of [[0,'Support +10s at finish'],[2,'Drain up to 20% at finish']]){
    const {run,draw}=play(card)
    run.notes=[true,true,null]
    const ui=draw(12)
    assert.equal(ui.wakeBenefit.textContent,text)
    assert.equal(ui.echoTrack.hidden,true)
    assert.equal(ui.wakeRun.dataset.beat,'current')
  }
})

function resolvedEcho({loss,secured,missed=false,last}){
  const {s,draw}=play(1)
  s.contacts=[{id:'C04',name:'Petrel',loss}]
  s.battle={lastEvent:'C04',secured,ammo:0,wake:{run:null,missed,last,lastAt:18}}
  return draw
}

test('the objective banner lasts five simulation seconds and leaves the score in the watch',()=>{
  const last='Echo · 3/3 · Full lock'
  const draw=resolvedEcho({loss:2,secured:18,last})
  for(const time of [18,22]){
    const {wakeResult}=draw(time)
    assert.equal(wakeResult.hidden,false)
    assert.equal(wakeResult.textContent.replace(/ +/g,' '),'Petrel · Objective complete / '+last)
  }
  const {wakeResult,watchEvent}=draw(23)
  assert.equal(wakeResult.hidden,true)
  assert.equal(watchEvent.firstElementChild.textContent,last)
})

test('later banners report miss or damage without repeating objective completion',()=>{
  for(const [missed,last,outcome] of [
    [true,'Echo · 1/3 · Lost contact','Miss'],
    [false,'Echo · 2/3 · Track held','Damaged']
  ]){
    const draw=resolvedEcho({loss:1,secured:10,missed,last})
    const {wakeResult}=draw(18)
    assert.equal(wakeResult.hidden,false)
    assert.equal(wakeResult.textContent.replace(/ +/g,' '),'Petrel · '+outcome+' / '+last)
    assert.equal(draw(23).wakeResult.hidden,true)
  }
})

test('empty stock keeps practice available without selecting a disabled card',()=>{
  const {s,draw}=play(0)
  const wake={card:0,stock:[0,0,0],run:null,lastPattern:{span:6,windows:[1,2,3]}}
  s.battle={wake,ammo:0,pending:0}
  const {loadout}=draw(0,true)
  assert.equal(loadout.hidden,false)
  assert.equal(loadout.disabled,false)
  assert.match(loadout.innerHTML,/Ammo · 0.*<strong>Practice<\/strong>/)
  const panel=wakePanel(wake)
  const cards=panel.match(/<button data-card="\d+"[^>]*>/g)
  assert.equal(cards.length,3)
  for(const card of cards){
    assert.match(card,/\bdisabled\b/)
    assert.match(card,/aria-pressed="false"/)
  }
  assert.match(panel,/<button data-act="practice">Pulse practice · Replay last pattern<\/button>/)
})

test('practice offers a first pattern before any completed run',()=>{
  const panel=wakePanel({card:1,stock:[3,2,1]})
  assert.match(panel,/<button data-card="1"[^>]*aria-pressed="true"/)
  assert.match(panel,/<button data-act="practice">Pulse practice · Try without spending ammo<\/button>/)
  assert.doesNotMatch(panel,/Replay last pattern/)
})
