import test from 'node:test'
import assert from 'node:assert/strict'
import {newPractice,advancePractice,tapPractice,freshPattern} from './practice.js'
import {pulse} from './resonance.js'

test('practice matches live pulse timing across all 1,224 legal three-sweep patterns',()=>{
  for(const span of [6,8,10,12]){
    const choices=span-3
    for(let code=0;code<choices**3;code++){
      const windows=[0,1,2].map(i=>1+Math.floor(code/choices**i)%choices)
      const run={start:37,span,windows,notes:[null,null,null]}
      const live={battle:{wake:{run}}},p=newPractice(run)
      for(let t=0;t<3*span;t++){
        live.time=run.start+t
        const beat=pulse(live)
        advancePractice(p,0)
        assert.equal(p.time,t)
        // Probe both open seconds independently, leaving the clock untapped.
        const probe={...p,notes:p.notes.slice()}
        const result=tapPractice(probe)
        assert.equal(result,beat.open?'hit':beat.offset<beat.start?'early':'late')
        if(beat.open)assert.equal(tapPractice(probe),'repeat')
        advancePractice(p,1)
      }
      const skipped=newPractice(run)
      advancePractice(skipped,3*span+1)
      assert.deepEqual(skipped,p)
      assert.equal(tapPractice(skipped),'done')
      assert.equal(pulse({...live,time:run.start+3*span}),undefined)
    }
  }
})

test('60 Hz frame deltas land exactly on window, sweep and finish boundaries',()=>{
  const p=newPractice()
  let last=0
  for(let frame=1;frame<=18*60;frame++){
    const now=frame*1000/60
    advancePractice(p,(now-last)/1000)
    last=now
    if(frame%60===0)assert.equal(p.time,frame/60)
    if(frame===60)assert.equal(tapPractice(p),'hit')
    if(frame===10*60)assert.equal(tapPractice(p),'late')
    if(frame===15*60)assert.equal(tapPractice(p),'hit')
  }
  assert.equal(p.done,true)
  assert.deepEqual(p.notes,[true,false,true])
})

test('real fractional offsets just before the boundaries remain playable',()=>{
  const p=newPractice()
  advancePractice(p,1-1e-9)
  assert.equal(tapPractice(p),'early')
  advancePractice(p,2)
  assert.equal(tapPractice(p),'hit')
  advancePractice(p,15)
  assert.equal(p.done,false)
  advancePractice(p,1e-9)
  assert.equal(p.done,true)
})

test('fresh patterns remain playable and different even with a repeating random source',t=>{
  const random=t.mock.method(Math,'random',()=>0)
  for(const span of [6,8,10,12]){
    const p=newPractice({span,windows:[1,span-3,2]})
    advancePractice(p,span*3)
    const before=structuredClone(p)
    for(const value of [0,.5,1-Number.EPSILON]){
      random.mock.mockImplementation(()=>value)
      const next=freshPattern(p)
      assert.deepEqual(p,before)
      assert.deepEqual(Object.keys(next).sort(),['span','windows'])
      assert.equal(next.span,span)
      assert.equal(next.windows.length,3)
      assert.notDeepEqual(next.windows,p.windows)
      assert.ok(next.windows.every(v=>Number.isInteger(v)&&v>=1&&v<=span-3))
    }
  }
})

test('practice borrows only the rhythm and never shares state with a completed run',()=>{
  const run={span:12,windows:[9,1,4],notes:[false,true,true],start:77}
  const before=structuredClone(run)
  const p=newPractice(run)
  assert.deepEqual(p,{span:12,windows:[9,1,4],time:0,notes:[null,null,null],done:false})
  assert.notEqual(p.windows,run.windows)
  advancePractice(p,9)
  assert.equal(tapPractice(p),'hit')
  advancePractice(p,100)
  assert.deepEqual(run,before)
  assert.deepEqual(newPractice(p),newPractice(run))
})

test('default sweeps accept one hit each, including the opening and just before closing',()=>{
  const p=newPractice()
  assert.equal(p.span,6)
  for(const time of [1,9.999,16]){
    assert.equal(tapPractice(p),'early')
    advancePractice(p,time-p.time)
    assert.equal(tapPractice(p),'hit')
    assert.equal(tapPractice(p),'repeat')
    advancePractice(p,Math.floor(time/6)*6+6-p.time)
  }
  assert.deepEqual(p.notes,[true,true,true])
  assert.equal(p.done,true)
  assert.equal(tapPractice(p),'done')
})

test('early taps cost nothing, expiration is exact, and next sweep accepts a fresh tap',()=>{
  const p=newPractice()
  advancePractice(p,.999)
  assert.equal(tapPractice(p),'early')
  assert.equal(p.notes[0],null)
  advancePractice(p,3-p.time)
  assert.equal(p.notes[0],false)
  assert.equal(tapPractice(p),'late')
  advancePractice(p,3)
  assert.equal(tapPractice(p),'early')
  advancePractice(p,2)
  assert.equal(tapPractice(p),'hit')
  advancePractice(p,2)
  assert.equal(tapPractice(p),'repeat')
  advancePractice(p,7)
  assert.deepEqual(p.notes,[false,true,false])
  assert.equal(tapPractice(p),'late')
  assert.equal(p.done,false)
})

test('a skipped frame expires every missed window without rewinding or exceeding the end',()=>{
  const p=newPractice({span:8,windows:[3,1,5]})
  advancePractice(p,11)
  for(const dt of [0,-1,NaN,Infinity])advancePractice(p,dt)
  assert.equal(p.time,11)
  assert.deepEqual(p.notes,[false,false,null])
  advancePractice(p,1000)
  assert.equal(p.time,24)
  assert.deepEqual(p.notes,[false,false,false])
  const end=structuredClone(p)
  advancePractice(p,1)
  assert.equal(tapPractice(p),'done')
  assert.deepEqual(p,end)
})
