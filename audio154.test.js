import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createSound} from './sound.js'

// Exercise the production mix against recording Web Audio endpoints.
function mixer(t){
  const commands=[],voices=[]
  const param=(frequency=false)=>({
    setTargetAtTime(value,time,tau){commands.push({value,time,tau,frequency})},
    setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}
  })
  function node(){
    return {gain:param(),pan:param(),frequency:param(true),Q:param(),
      threshold:param(),knee:param(),ratio:param(),
      connect(destination){return destination},start(){},stop(){}}
  }
  class AudioContext{
    currentTime=0
    sampleRate=8
    createBuffer(){return {getChannelData:()=>new Float32Array(56)}}
    createBiquadFilter=node
    createBufferSource=node
    createGain=node
    createDynamicsCompressor=node
    createStereoPanner=node
    createOscillator(){return {...node(),start(time){if(time!==undefined)voices.push(time)}}}
  }
  const context=new AudioContext()
  globalThis.window={AudioContext:class {constructor(){return context}}}
  globalThis.document={hidden:false}
  t.after(()=>{delete globalThis.document;delete globalThis.window})
  const s={time:0,depth:38,speed:9,storm:.3,hull:100,contacts:[],single:true,battle:{own:{}}}
  return {mix:createSound(),s,context,commands,voices}
}

test('steady mix schedules each gain once and frequencies continuously across 60 frames, preserving pause time constants',t=>{
  const {mix,s,context,commands}=mixer(t)
  for(let i=0;i<60;i++){
    context.currentTime=i/60
    mix.update(s,false)
  }
  assert.equal(commands.length,251)
  assert.equal(commands.filter(c=>c.time===0).length,15)
  assert.equal(commands.filter(c=>c.frequency).length,240)
  commands.length=0
  for(let i=0;i<60;i++){
    context.currentTime=1+i/60
    mix.update(s,true)
  }
  assert.equal(commands.length,5)
  assert.equal(commands.filter(c=>c.tau===.045&&c.value===0).length,3)
  assert.ok(commands.every(c=>c.time===1))
  commands.length=0
  mix.update(s,false)
  assert.equal(commands.filter(c=>c.tau===.18).length,3)
})

test('volume, visibility, pump and leak changes remain responsive between ticks',t=>{
  const {mix,s,commands,context}=mixer(t)
  mix.update(s,false)
  commands.length=0
  context.currentTime=.1
  mix.update(s,false,.45)
  document.hidden=true
  mix.update(s,false,.45)
  document.hidden=false
  s.battle.pumping=true
  s.battle.own.drive=1
  mix.update(s,false,.45)
  assert.deepEqual(commands.filter(c=>!c.frequency).map(c=>c.value),[.45,0,.45,.094,.16])
  assert.ok(commands.every(c=>c.time===.1))
})

test('unchanged targets do not suppress repeated cue envelopes or real-time creaks',t=>{
  const {mix,s,context,commands,voices}=mixer(t)
  mix.update(s,false)
  commands.length=0
  for(const time of [1,2]){
    context.currentTime=time
    mix.cue('save')
    mix.update(s,false)
  }
  assert.deepEqual(voices,[1,1.065,2,2.065])
  context.currentTime=6
  mix.update(s,false)
  assert.deepEqual(voices.slice(4),[6,6.14])
  assert.equal(commands.filter(c=>!c.frequency).length,0)
})

test('escort splash, muffled miss and breach have distinct cue timing',t=>{
  const {mix,context,voices}=mixer(t)
  for(const [name,at,offsets] of [['sonarPossible',0,[.22,.48]],['sonarEnded',1,[.22]],['incoming',0,[0,.31,.62]],['torpedoPass',2,[0,0]],['chargeSplash',1,[.01]],['chargeMiss',3,[.01,.24]],['breach',6,[0,.036]],['torpedoHit',8,[0,0,.24,.40,.46,.24,.276]]]){
    voices.length=0
    context.currentTime=at
    mix.cue(name)
    assert.deepEqual(voices,offsets.map(delay=>at+delay))
  }
})

test('only a public flight sounds, with brighter wash on the helicopter camera and no intent cue',t=>{
  const {mix,s,commands}=mixer(t)
  function listen(view=false,paused=false,volume=.65){
    commands.length=0
    mix.update(s,paused,volume,'mix',view)
    return commands.filter(c=>!c.frequency).map(c=>c.value)
  }
  listen()
  const flight=s.battle.flight={phase:'scheduled',recall:true}
  assert.deepEqual(listen(true),[])
  flight.phase='overhead'
  const distant=listen()
  assert.equal(distant.length,2)
  assert.ok(distant.every(v=>v>0))
  flight.recall=false
  flight.investigate=true
  assert.deepEqual(listen(),[])
  const near=listen(true)
  assert.equal(near.length,2)
  assert.ok(near.every((v,i)=>v>distant[i]))
  for(const phase of ['routine','hunt']){
    flight.phase=phase
    assert.deepEqual(listen(true),[])
  }
  assert.deepEqual(listen(),distant)
  assert.deepEqual(listen(false,false,0),[0,0])
  assert.deepEqual(listen(),[.65,distant[0]])
  listen(false,true)
  assert.ok(commands.some(c=>c.tau===.035&&c.value===0))
  listen()
  flight.phase='departed'
  assert.deepEqual(listen(true),[0])
})
