// From repo root, node tools/audio87.mjs. BASE can point to 0.86 sound.js outside a git checkout.
import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'

const out=resolve(process.env.OUT||'/tmp/listen87b')
await mkdir(out,{recursive:true})
const sources={'old.js':process.env.BASE?await readFile(process.env.BASE):execFileSync('git',['show','2a05521:sound.js'])}
for(const f of ['sound.js','hull-audio.js','crew-audio.js','rough-water.js'])sources[f]=await readFile(f)
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const sr=48000,pre=8,seconds=60,clip=6
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
 const page=await browser.newPage()
 await page.route('**/*',r=>{
   const key=new URL(r.request().url()).pathname.slice(1)
   if(!key)return r.fulfill({body:'<!doctype html>',contentType:'text/html'})
   return Object.hasOwn(sources,key)?r.fulfill({body:sources[key],contentType:'text/javascript'}):r.abort()
 })
 await page.goto('http://localhost/')
 const report={chromium:browser.version(),sources:Object.fromEntries(Object.entries(sources).map(([k,v])=>[k,hash(v)])),sr,seconds,pre,clip,
   method:'OfflineAudioContext, fixed 38 m, storm .35, volume .65, noise seed 22, one initial update, no cues. Master stereo power integrated at the expected modulation frequency and divided by total power. Midrange probe uses three cascaded 180 Hz high-pass and 1500 Hz low-pass pairs at Q .707. Clips use first six measured seconds with 20 ms fades.',rows:[]}
 for(const speed of [0,8,16,24]){
  const row={speed,hz:1+speed/5}
  for(const version of ['baseline','candidate']){
   const sample=await page.evaluate(async({speed,sr,pre,seconds,clip,hz,version})=>{
     const {createSound}=await import(version==='baseline'?'/old.js':'/sound.js')
     let seed=22
     Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
     const ctx=new OfflineAudioContext(2,sr*(pre+seconds),sr)
     window.AudioContext=function(){return ctx}
     createSound().update({speed,depth:38,time:0,hull:100,storm:.35,contacts:[]},false,.65)
     const data=await ctx.startRendering()
     const left=data.getChannelData(0),right=data.getChannelData(1)
     // Restrict a copy of the master to the low-mid and midrange for a bass-poor proxy.
     const probe=new OfflineAudioContext(2,data.length,sr)
     const player=probe.createBufferSource()
     player.buffer=data
     let node=player
     for(let i=0;i<3;i++)for(const [type,hz] of [['highpass',180],['lowpass',1500]]){
       const filter=probe.createBiquadFilter()
       filter.type=type
       filter.frequency.value=hz
       filter.Q.value=-3 // Q in dB for Web Audio low/high-pass
       node=node.connect(filter)
     }
     node.connect(probe.destination)
     player.start()
     const mid=await probe.startRendering()
     const ml=mid.getChannelData(0),mr=mid.getChannelData(1)
     const pcm=new Int16Array(2*sr*clip)
     let peak=0,sum=0,x=0,y=0,ms=0,mx=0,my=0
     for(let i=0;i<sr*seconds;i++){
       const a=left[i+pre*sr],b=right[i+pre*sr],power=(a*a+b*b)/2
       peak=Math.max(peak,Math.abs(a),Math.abs(b))
       sum+=power
       const angle=2*Math.PI*hz*i/sr
       const mp=(ml[i+pre*sr]**2+mr[i+pre*sr]**2)/2
       const cos=Math.cos(angle),sin=Math.sin(angle)
       x+=power*cos
       y+=power*sin
       ms+=mp
       mx+=mp*cos
       my+=mp*sin
       if(i<clip*sr){
         const level=32767*Math.min(1,i/(.02*sr),(clip*sr-1-i)/(.02*sr))
         pcm[i*2]=Math.round(level*a)
         pcm[i*2+1]=Math.round(level*b)
       }
     }
     window.bytes=new Uint8Array(pcm.buffer)
     return {peak,rmsDb:10*Math.log10(sum/(sr*seconds)),midPulse:2*Math.hypot(mx,my)/ms,midDb:10*Math.log10(ms/(sr*seconds)),pulse:2*Math.hypot(x,y)/sum}
   },{speed,sr,pre,seconds,clip,hz:row.hz,version})
   const size=clip*sr*4,wav=Buffer.alloc(size+44)
   wav.write('RIFF');wav.write('WAVEfmt ',8);wav.write('data',36)
   for(const [at,n] of [[4,36+size],[16,16],[24,sr],[28,4*sr],[40,size]])wav.writeUInt32LE(n,at)
   for(const [at,n] of [[20,1],[22,2],[32,4],[34,16]])wav.writeUInt16LE(n,at)
   for(let offset=0;offset<size;offset+=524288){
     const part=await page.evaluate(offset=>{
       let text=''
       for(let i=offset;i<offset+524288;i+=32768)text+=String.fromCharCode(...window.bytes.subarray(i,i+32768))
       return btoa(text)
     },offset)
     const chunk=Buffer.from(part,'base64')
     assert.equal(chunk.length,Math.min(size-offset,524288))
     chunk.copy(wav,44+offset)
   }
   sample.hash=hash(wav)
   row[version]=sample
   console.log(speed,version,sample)
   await writeFile(resolve(out,version+'-'+speed+'.wav'),wav)
  }
  row.deltaDb=row.candidate.rmsDb-row.baseline.rmsDb
  report.rows.push(row)
 }
 await writeFile(resolve(out,'audio.json'),JSON.stringify(report,null,2)+'\n')
 for(const {speed,candidate,baseline,deltaDb} of report.rows){
   assert.ok(Math.abs(deltaDb)<1&&candidate.peak<1)
   if(speed)assert.ok(candidate.pulse>baseline.pulse+.025&&candidate.midPulse>baseline.midPulse+.02)
   else assert.ok(Math.abs(candidate.pulse-baseline.pulse)<.00001&&Math.abs(deltaDb)<.0001)
 }
}finally{await browser.close()}
