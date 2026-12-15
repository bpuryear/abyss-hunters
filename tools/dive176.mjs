// Reproduce the live mixer with a new watch projection each display frame.
// BASELINE=1 reads the previous audio implementation from the release commit.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {writeFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {buildSync} from 'esbuild'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'

const baseline=process.env.BASELINE==='1'
const out=process.env.OUT||'docs/evidence/core176/'+(baseline?'before':'play')
const sr=44100,duration=14,lead=4,fps=60,seed=1987
const hash=a=>createHash('sha256').update(a).digest('hex')
await mkdir(out,{recursive:true})
const boat=startEncounter(seed,false,0,true,'ocean172-2','manual')
order(boat,'depth',220)
const states=[]
while(boat.time<86){
  step(boat)
  respond(boat)
  if(boat.time===77)order(boat,'depth',0)
  if(boat.time>=72-lead)states.push(structuredClone(boat))
}
const timeline=states.map(s=>({time:s.time,depth:s.depth,speed:s.speed,...s.battle.pressure}))
assert.deepEqual(timeline.filter(row=>row.grounded).map(row=>row.time),[73,74,75,76,77])
const release='076f85a'
const old=file=>execFileSync('git',['show',release+':'+file],{encoding:'utf8'})
const mixer=baseline?old('sound.js').replace("import {hullAudio} from './hull-audio.js'",()=>old('hull-audio.js')):"export * from './sound.js'"
const contents=mixer+"\nexport {watchView} from './watch-view.js'"
const {text}=buildSync({stdin:{contents,resolveDir:process.cwd()},bundle:true,write:false,format:'iife',globalName:'api'}).outputFiles[0]
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  const page=await browser.newPage({offline:true})
  const report={version:baseline?release:'working tree',browser:browser.version(),sr,duration,lead,fps,seed,timeline,mixerSha256:hash(text),
    method:'Offline stereo render. Four seconds of preroll. Clip starts at 72 s. Compare with same render omitting the grounded flag. Values are linear full scale.'}
  await page.addScriptTag({content:text})
  report.measurements=await page.evaluate(async({states,sr,lead,duration,fps,seed})=>{
    async function render(control){
      let rng=seed
      Math.random=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296)
      const ctx=new OfflineAudioContext(2,sr*(duration+lead),sr)
      window.AudioContext=function(){return ctx}
      const mix=api.createSound()
      const s={},pressure={}
      function update(f){
        if(f%fps===0){
          Object.assign(s,states[f/fps])
          Object.assign(pressure,s.battle.pressure)
          if(control)pressure.grounded=false
          s.battle={...s.battle,pressure}
        }
        mix.update(api.watchView(s),false,.65,'mix')
      }
      update(0)
      const tasks=[]
      for(let f=1;f<fps*(duration+lead);f++)tasks.push(ctx.suspend(f/fps).then(()=>{update(f);return ctx.resume()}))
      const result=await ctx.startRendering()
      await Promise.all(tasks)
      return [0,1].map(c=>result.getChannelData(c).subarray(sr*lead))
    }
    const stereo=await render(false),control=await render(true)
    const pcm=new Int16Array(duration*sr*2)
    let onset=null
    for(let i=0;i<sr*duration;i++)for(let c=0;c<2;c++){
      if(onset===null&&Math.abs(stereo[c][i]-control[c][i])>.0001)onset=i/sr
      pcm[2*i+c]=Math.round(32767*stereo[c][i])
    }
    window.pcm=new Uint8Array(pcm.buffer)
    const phases={}
    for(const [name,from,to] of [['approach',0,1],['contact',1,1.25],['scrape',1.25,6],['release',6,7],['clear',7,14]]){
      let power=0,diff=0,peak=0
      for(let i=sr*from;i<sr*to;i++)for(let c=0;c<2;c++){
        const x=stereo[c][i]
        power+=x*x
        diff+=(x-control[c][i])**2
        peak=Math.max(peak,Math.abs(x))
      }
      const rms=sum=>Math.sqrt(sum/(2*sr*(to-from)))
      phases[name]={peak,rms:rms(power),deltaRms:rms(diff)}
    }
    return {onset,phases}
  },{states,sr,lead,duration,fps,seed})
  const {onset,phases}=report.measurements
  console.log(report.measurements)
  assert.ok(onset!==null&&Math.abs(onset-1)<1/fps)
  for(const row of Object.values(phases))assert.ok(row.peak<1&&row.rms>0)
  assert.ok(phases.scrape.deltaRms>.0001)
  const size=4*sr*duration,wav=Buffer.alloc(44+size)
  wav.write('RIFF');wav.writeUInt32LE(size+36,4);wav.write('WAVEfmt ',8)
  for(const [at,n] of [[16,16],[24,sr],[28,4*sr],[40,size]])wav.writeUInt32LE(n,at)
  for(const [at,n] of [[20,1],[22,2],[32,4],[34,16]])wav.writeUInt16LE(n,at)
  wav.write('data',36)
  for(let i=0;i<size;i+=32768){
    const part=await page.evaluate(i=>btoa(String.fromCharCode(...window.pcm.subarray(i,i+32768))),i)
    Buffer.from(part,'base64').copy(wav,44+i)
  }
  report.wavSha256=hash(wav)
  await writeFile(out+'/dive.wav',wav)
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}finally{await browser.close()}
