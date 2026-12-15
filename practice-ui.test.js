import test from 'node:test'
import assert from 'node:assert/strict'
import {practiceConsole} from './practice-ui.js'

function rehearsal(t){
  let now=0
  t.mock.method(performance,'now',()=>now)
  const cues=[]
  function control(){
    return {focus(){},setAttribute(){},classList:{toggle(){}},style:{setProperty(){}},dataset:{}}
  }
  const rows=Array.from({length:3},()=>{
    const caption=control()
    return {...control(),querySelector:()=>caption}
  })
  const controls=new Map()
  const get=selector=>{
    if(!controls.has(selector))controls.set(selector,control())
    return controls.get(selector)
  }
  const root={querySelector:get,querySelectorAll:()=>rows}
  const drill=practiceConsole(root,{span:6,windows:[1,2,3]},cue=>cues.push(cue))
  drill.input('start')
  function advance(ms){
    now+=ms
    drill.advance(now)
  }
  return {...drill,advance,cues,rows,get}
}

test('manual pause and focus loss hold the open sweep without replaying its bell',t=>{
  const {advance,input,hold,cues,get}=rehearsal(t)
  advance(1000)
  assert.deepEqual(cues,['beatOpen'])
  for(const pause of [()=>input('pause'),hold]){
    pause()
    assert.ok(get('[data-drill=hit]').disabled)
    advance(30000)
    input('hit')
    assert.equal(get('#practiceScore').textContent,'0/3')
    assert.deepEqual(cues,['beatOpen'])
    input('pause')
    assert.match(get('#coaching').textContent,/Pulse now/)
    assert.deepEqual(cues,['beatOpen'])
  }
  input('hit')
  assert.deepEqual(cues,['beatOpen','beatHit'])
})

test('repeated practice taps score once and suppress the expiry cue',t=>{
  const {advance,input,cues,get,rows}=rehearsal(t)
  input('hit')
  assert.deepEqual(cues,[])
  advance(1000)
  input('hit')
  input('hit')
  advance(500)
  input('hit')
  advance(1500)
  assert.equal(rows[0].dataset.state,'counted')
  assert.equal(get('#practiceScore').textContent,'1/3')
  assert.deepEqual(cues,['beatOpen','beatHit'])
})

test('an unanswered sweep sounds one miss across late taps, pause and further frames',t=>{
  const {advance,input,cues,rows}=rehearsal(t)
  advance(1000)
  advance(2000)
  assert.equal(rows[0].dataset.state,'missed')
  assert.equal(rows[0].dataset.empty,'true')
  assert.deepEqual(cues,['beatOpen','beatMiss'])
  input('hit')
  assert.equal(rows[0].dataset.empty,'false')
  input('pause')
  advance(9000)
  input('pause')
  advance(1000)
  input('hit')
  assert.deepEqual(cues,['beatOpen','beatMiss'])
  advance(4000)
  assert.deepEqual(cues,['beatOpen','beatMiss','beatOpen'])
})

test('a tap at time zero receives Early feedback and remains distinguishable from no input',t=>{
  const {advance,input,cues,get,rows}=rehearsal(t)
  input('hit')
  assert.match(get('#coaching').textContent,/^Early\b/)
  assert.equal(get('#practiceScore').textContent,'0/3')
  assert.deepEqual(cues,[])
  advance(1000)
  assert.match(get('#coaching').textContent,/Pulse now/)
  advance(2000)
  assert.equal(rows[0].querySelector('span').textContent,'Early only')
  assert.equal(rows[0].dataset.empty,'false')
  assert.deepEqual(cues,['beatOpen','beatMiss'])
})

test('changing pace on the result updates the advice before retry',t=>{
  const {advance,input,get}=rehearsal(t)
  advance(18000)
  assert.match(get('#coaching').textContent,/half speed/)
  input('half')
  assert.match(get('#coaching').textContent,/Retry the same/)
  assert.match(get('#patternName').textContent,/12 s per sweep/)
})
