import {test} from 'node:test'
import assert from 'node:assert/strict'
import {hullAudio} from './hull-audio.js'
import {depthMotion} from './sound.js'
import {watchView} from './watch-view.js'

const boat=()=>({time:0,depth:110,speed:9,contacts:[],
  battle:{survey164:true,pressure:{grounded:true,load:.65}}})

function recorder(project){
  const ctx={currentTime:0},events=[]
  const record=kind=>(...args)=>events.push([ctx.currentTime,kind,...args])
  const sound=hullAudio({ctx,events:{},pan:(_,side)=>side,
    gain:()=>({gain:{setTargetAtTime:record('gain')}}),
    note:record('note'),burst:record('burst')})
  const direction=depthMotion()
  return {events,frame(s,time,paused=false){
    const view=project(s)
    ctx.currentTime=time
    sound(view,paused)
    return direction(view,paused)
  }}
}

for(const fps of [30,60,120]){
  test('regional audio follows the same six seconds through fresh watch views at '+fps+' Hz',async t=>{
    const s=boat(),raw=recorder(v=>v),filtered=recorder(watchView)
    assert.notEqual(watchView(s),watchView(s))
    const motion=[],expected=[]
    for(let frame=0;frame<6*fps;frame++){
      s.time=Math.floor(frame/fps)
      s.depth=[110,111,112,112,111,110][s.time]
      expected.push(raw.frame(s,frame/fps))
      motion.push(filtered.frame(s,frame/fps))
    }
    await t.test('depth motion',()=>{
      assert.equal(motion.filter(Boolean).length,4*fps)
      assert.deepEqual(motion,expected)
    })
    await t.test('grounding and pressure schedule',()=>{
      assert.ok(raw.events.length>10)
      assert.equal(filtered.events.length,raw.events.length)
      assert.deepEqual(filtered.events,raw.events)
    })
  })
}

for(const change of ['rewind','restart']){
  test('regional projection resets audio state on '+change,()=>{
    let s=boat()
    const raw=recorder(v=>v),filtered=recorder(watchView)
    const check=(t,direction,paused=false)=>{
      assert.equal(raw.frame(s,t,paused),direction)
      assert.equal(filtered.frame(s,t,paused),direction)
      assert.deepEqual(filtered.events,raw.events)
    }
    s.time=30
    check(0,0)
    s.depth++
    s.time++
    check(1,1)
    // A different patrol can be farther along, so time alone cannot identify it.
    if(change==='restart')s=boat()
    s.time=change==='restart'?51:2
    s.depth=80
    check(2,0)
    s.depth--
    s.time++
    check(3,-1)
    check(3.1,0,true)
    check(3.2,0)
  })
}

test('a grounding strike belongs to first contact, not resume or restored contact',()=>{
  const s=boat(),r=recorder(watchView)
  const p=s.battle.pressure
  const strikes=()=>r.events.filter(e=>e[1]==='note'&&e[3]===118).length
  s.speed=0
  p.load=0
  p.grounded=false
  r.frame(s,0)
  p.grounded=true
  r.frame(s,1)
  assert.equal(strikes(),1)
  r.frame(s,2,true)
  r.frame(s,3)
  r.frame(s,4)
  assert.equal(strikes(),1)
  assert.equal(r.events.filter(e=>e[1]==='burst').length,2)
  r.frame(boat(),5)
  assert.equal(strikes(),1)
  r.frame(s,6)
  p.grounded=false
  r.frame(s,7)
  p.grounded=true
  r.frame(s,8)
  assert.equal(strikes(),2)
})
