// From the repository root: node tools/audio82.mjs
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
const sr=48000,from=380,to=460,pre=4,states=[]
assert.equal(s.battle.weather,'Gale')
for(let t=from-pre;t<to;t++){
 while(!s.result&&s.time<t)step(s)
 assert.equal(s.time,t)
 const {time,speed,depth,y,storm,hull,single,repairing}=s
 const {front}=s.battle.convoy
 const {own,pumping,patch}=s.battle
 states.push(structuredClone({time,speed,depth,y,storm,hull,single,repairing,contacts:[],battle:{convoy:{front},own,pumping,patch}}))
}
const report={chromium:browser.version(),hashes,seed:92,route:'Outer auto',weather:s.battle.weather,sampleRate:sr,from,to,pre,volume:.65,noiseSeed:22,method:'Continuous stereo OfflineAudioContext for each condition with a 4 s preroll. Update once per game second, matching 1x. Matched control removes only convoy.front from the same recorded states. Contacts and UI cues omitted. Master output after compression. WAV is the front run in signed 16-bit PCM without normalization.',rows:[]}
p.on('console',m=>console.log(m.text()))
const [baseline,actual]=await p.evaluate(async ({states,sr,pre})=>{
 const {createSound}=await import('/sound.js')
 async function run(front){
  let seed=22
  Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const ctx=new OfflineAudioContext(2,sr*states.length,sr)
  window.AudioContext=function(){return ctx}
  const sound=createSound()
  function update(i){
   const state=structuredClone(states[i])
   if(!front)delete state.battle.convoy.front
   if(Math.abs(ctx.currentTime-i)>128/sr)throw Error('Clock drift at '+i)
   sound.update(state,false,.65)
  }
  update(0)
  const updates=states.slice(1).map((_,i)=>ctx.suspend(i+1).then(async()=>{update(i+1);await ctx.resume()}))
  const render=await ctx.startRendering()
  await Promise.all(updates)
  const data=[render.getChannelData(0),render.getChannelData(1)]
  const seconds=[],pcm=new Int16Array(2*sr*(states.length-pre))
  for(let t=pre;t<states.length;t++){
   let power=0,peak=0
   for(let i=t*sr;i<(t+1)*sr;i++)for(let c=0;c<2;c++){
    const v=data[c][i]
    power+=v*v
    peak=Math.max(peak,Math.abs(v))
    if(front)pcm[2*(i-pre*sr)+c]=Math.round(32767*v)
   }
   seconds.push({peak,rmsDb:10*Math.log10(power/(2*sr))})
  }
  if(front)window.pcm=new Uint8Array(pcm.buffer)
  console.log('Rendered',front?'front':'control')
  return seconds
 }
 return [await run(false),await run(true)]
},{states,sr,pre})
for(const [i,state] of states.slice(pre).entries()){
 const {time,speed,depth,y,storm}=state
 const g=state.battle.convoy
 const row={time,speed,depth,y,storm,front:g.front,center:frontNorth(g,time),rough:roughWater(g,time,y),baseline:baseline[i],actual:actual[i],deltaDb:actual[i].rmsDb-baseline[i].rmsDb}
 assert.ok(row.actual.peak<1&&row.baseline.peak<1)
 report.rows.push(row)
}
const size=4*sr*(to-from),wav=Buffer.alloc(44+size)
wav.write('RIFF');wav.writeUInt32LE(size+36,4);wav.write('WAVEfmt ',8)
for(const [at,n] of [[16,16],[24,sr],[28,4*sr],[40,size]])wav.writeUInt32LE(n,at)
for(const [at,n] of [[20,1],[22,2],[32,4],[34,16]])wav.writeUInt16LE(n,at)
wav.write('data',36)
for(let start=0;start<size;start+=524288){
 const part=await p.evaluate(start=>{
  let text=''
  for(let i=start;i<start+524288;i+=32768)text+=String.fromCharCode(...window.pcm.subarray(i,i+32768))
  return btoa(text)
 },start)
 const bytes=Buffer.from(part,'base64')
 assert.equal(bytes.length,Math.min(size-start,524288))
 bytes.copy(wav,44+start)
}
report.wavHash=createHash('sha256').update(wav).digest('hex')
report.peak=Math.max(...actual.map(r=>r.peak))
const core=report.rows.filter(r=>r.rough===1)
const power=key=>core.reduce((sum,r)=>sum+10**(r[key].rmsDb/10),0)
report.core={start:core[0].time,end:core.at(-1).time+1,deltaDb:10*Math.log10(power('actual')/power('baseline'))}
assert.ok(report.core.deltaDb>.5)
assert.ok(Math.abs(report.rows.at(-1).deltaDb)<.01)
assert.equal(wav.length,44+4*sr*(to-from))
await writeFile('/tmp/sea82.wav',wav)
await writeFile('/tmp/audio82.json',JSON.stringify(report,null,2)+'\n')
console.log(report.peak,report.wavHash)
console.table(report.rows.filter(r=>r.time%5===0||r.time===459).map(({time,rough,deltaDb})=>({time,rough,deltaDb})))
}finally{await browser.close()}
