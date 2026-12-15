import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createSound} from './sound.js'
import {hullAudio} from './hull-audio.js'

// Like audio154, use recording endpoints. Follow actual source connections
// so swapping the focus controls between two buses fails this test.
function mixer(t){
  const nodes=[]
  function param(){
    return {
      setTargetAtTime(value){this.target=value},
      setValueAtTime(value){this.start=value},
      linearRampToValueAtTime(value){this.peak=value},
      exponentialRampToValueAtTime(){}
    }
  }
  function node(){
    const n={gain:param(),pan:param(),frequency:param(),Q:param(),
      threshold:param(),knee:param(),ratio:param(),
      connect(out){this.out=out;return out},start(){},stop(){}}
    nodes.push(n)
    return n
  }
  const ctx={sampleRate:8,currentTime:0,createBuffer:()=>({getChannelData:()=>new Float32Array(56)}),
    createOscillator:node,createBiquadFilter:node,createBufferSource:node,
    createGain:node,createDynamicsCompressor:node,createStereoPanner:node}
  globalThis.window={AudioContext:class {constructor(){return ctx}}}
  globalThis.document={hidden:false}
  t.after(()=>{delete globalThis.document;delete globalThis.window})
  function amplitude(hz){
    let n=nodes.findLast(n=>(n.frequency.start??n.frequency.value)===hz)
    assert.ok(n,'missing source '+hz)
    let level=1
    for(;n;n=n.out)level*=n.gain.target??n.gain.peak??n.gain.value??1
    return level
  }
  return {mix:createSound(),ctx,amplitude}
}

test('focus changes the selected sound paths while crew and flooding alerts retain their levels',t=>{
  const {mix,ctx,amplitude}=mixer(t)
  const s={time:0,depth:15,speed:12,storm:.3,hull:90,single:true,contacts:[],
    battle:{pumping:true,own:{drive:1},pressure:{grounded:false,load:0}}}
  const sources={drive:50,hull:86,water:1350,crew:555,flood:235}
  function read(focus){
    ctx.currentTime+=.1
    mix.update(s,false,.7,focus)
    mix.cue('crewAck')
    mix.cue('waterRise')
    return Object.fromEntries(Object.entries(sources).map(([key,hz])=>[key,amplitude(hz)]))
  }
  const initial=read('mix')
  for(const v of Object.values(initial))assert.ok(v>0)
  for(const focus of ['water','hull','drive']){
    const snapshot=read(focus)
    assert.deepEqual(read(focus),snapshot)
    for(const key of ['water','hull','drive']){
      assert.ok(key===focus?snapshot[key]>initial[key]:snapshot[key]<initial[key],key)
    }
    assert.equal(snapshot.flood,initial.flood)
    assert.equal(snapshot.crew,initial.crew)
    assert.deepEqual(read('mix'),initial)
  }
  mix.update(s,false,0,'hull')
  for(const hz of Object.values(sources))assert.equal(amplitude(hz),0)
})

function instrument(load,grounded=false,speed=0){
  const hidden=()=>assert.fail('structural sound read outside own boat')
  const s={time:0,speed,get contacts(){return hidden()},get world(){return hidden()},
    battle:{pressure:{load,grounded},get convoy(){return hidden()},get c(){return hidden()}}}
  const ctx={currentTime:0},events=[],ramps=[]
  const sound=hullAudio({ctx,events:{},pan:(_,position)=>position,
    gain:()=>({gain:{setTargetAtTime:v=>ramps.push(v)}}),
    note:()=>events.push(ctx.currentTime),burst:()=>events.push(ctx.currentTime)})
  return {s,ctx,events,ramps,sound}
}

test('hull sounds depend on audio time and own-boat conditions, never queued simulation seconds',()=>{
  function trace(rate,load,grounded=false,speed=0){
    const {ctx,s,sound,events}=instrument(load,grounded,speed)
    for(let i=0;i<1200;i++){
      ctx.currentTime=i/60
      s.time=Math.floor(rate*ctx.currentTime)
      sound(s,false)
    }
    return [...new Set(events)]
  }
  assert.deepEqual(trace(1,0),[])
  const high=trace(1,1)
  assert.ok(high.length>trace(1,.2).length)
  assert.deepEqual(high,trace(32,1))
  const fast=trace(32,0,true,24)
  assert.ok(fast.length>trace(32,0,true,1).length)
  assert.ok(fast.length<=121)
})

test('pause, results and missing state silence structural voices, with no catch-up burst on resume',()=>{
  const {ctx,s,sound,events,ramps}=instrument(1,true,24)
  sound(s,false)
  const volley=events.length
  assert.ok(volley>0&&volley<=8)
  for(let i=0;i<1000;i++){
    s.time++
    sound(s,false)
  }
  assert.equal(events.length,volley)
  sound(s,true)
  assert.equal(ramps.at(-1),0)
  ctx.currentTime+=3600
  sound(s,true)
  s.result='loss'
  sound(s,false)
  sound(null,false)
  assert.equal(events.length,volley)
  s.result=null
  sound(s,false)
  assert.equal(events.length,2*volley)
  assert.ok(ramps.at(-1)>0)
})
