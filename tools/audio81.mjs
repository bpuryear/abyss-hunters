// From the repository root: node tools/audio81.mjs
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const {startEncounter}=await import(resolve('planner.js'))
const {step}=await import(resolve('sim.js'))
const {roughWater,frontNorth}=await import(resolve('rough-water.js'))
const files=['sound.js','hull-audio.js','rough-water.js','crew-audio.js']
const src=Object.fromEntries(await Promise.all(files.map(async f=>[f,await readFile(f,'utf8')])))
const hashes=Object.fromEntries(files.map(k=>[k,createHash('sha256').update(src[k]).digest('hex')]))
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
const p=await browser.newPage()
await p.route('**/*',route=>{
 const name=new URL(route.request().url()).pathname.slice(1)
 if(!name)return route.fulfill({body:'<!doctype html><title>Audio probe</title>',contentType:'text/html'})
 return Object.hasOwn(src,name)?route.fulfill({body:src[name],contentType:'text/javascript'}):route.abort()
})
await p.goto('http://localhost/')
const s=startEncounter(92,true,0,true,'crossing')
const report={chromium:browser.version(),hashes,seed:92,route:'Outer auto',sampleRate:48000,startSeconds:2,endSeconds:6,volume:.65,noiseSeed:22,method:'Single game snapshot per render. Omit unrelated transient cues by clearing contacts. Matched control removes only convoy.front. Results are final stereo output after compression.',rows:[]}
for(const target of [390,400,420,440,450]){
 while(!s.result&&s.time<target)step(s)
 assert.equal(s.time,target)
 const {time,speed,depth,y,storm}=s
 const {front}=s.battle.convoy
 const center=frontNorth(s.battle.convoy,time)
 const rough=roughWater(s.battle.convoy,time,y)
 const result=await p.evaluate(async s=>{
 const {createSound}=await import('/sound.js')
 const {roughWater}=await import('/rough-water.js')
 const sample=async state=>{
  let seed=22
  Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const sr=48000,ctx=new OfflineAudioContext(2,sr*6,sr)
  window.AudioContext=function(){return ctx}
  const sound=createSound()
  sound.update(state,false,.65)
  const render=await ctx.startRendering()
  let peak=0,power=0
  for(let c=0;c<2;c++){
   const data=render.getChannelData(c)
   for(let i=sr*2;i<data.length;i++){
    peak=Math.max(peak,Math.abs(data[i]))
    power+=data[i]**2
   }
  }
  return {rough:roughWater(state.battle.convoy,state.time,state.y),peak,rmsDb:10*Math.log10(power/(sr*8))}
 }
 const control=structuredClone(s)
 delete control.battle.convoy.front
 const baseline=await sample(control),actual=await sample(s)
 return {baseline,actual,deltaDb:actual.rmsDb-baseline.rmsDb}
 },{...s,contacts:[]})
 const row={time,speed,depth,y,storm,front,center,rough,...result}
 report.rows.push(row)
 console.log(time,rough,result.deltaDb,result.actual.peak)
 assert.equal(result.actual.rough,rough)
 assert.equal(result.baseline.rough,0)
 assert.ok(result.actual.peak<1)
 if(rough===0)assert.ok(Math.abs(result.deltaDb)<.01)
 if(rough===1)assert.ok(result.deltaDb>.5)
}
assert.deepEqual(report.rows.map(r=>r.rough===1),[false,false,true,false,false])
await writeFile('/tmp/audio81.json',JSON.stringify(report,null,2)+'\n')
}finally{await browser.close()}
