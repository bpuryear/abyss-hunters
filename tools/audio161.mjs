// Render synthetic public own-boat states through the real stereo mixer in
// Chromium, completely offline. From repository root: node tools/audio161.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {writeFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {buildSync} from 'esbuild'

const out=process.env.OUT||'docs/evidence/core161/audio'
const reference='fdac9f4'
const sr=44100,duration=16
const hash=a=>createHash('sha256').update(a).digest('hex')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  const page=await browser.newPage({offline:true})
  const report={reference,browser:browser.version(),sr,duration,seed:161,
    sequence:'0–2 s calm, 2–8 s pressure building to damage, 8–12 s grounding, 12–14 s paused, 14–16 s muted. Constant thrust and depth to isolate hull response. Instantaneous synthetic state changes.',
    units:'Linear full-scale samples. RMS and absolute peak over both channels. Tail is final 250 ms of a window.',sources:{},runs:[]}
  for(const name of ['previous','current']){
    const contents= name==='previous'?execFileSync('git',['show',reference+':sound.js'],{encoding:'utf8'}):"export * from './sound.js'"
    const {text}=buildSync({stdin:{contents,resolveDir:process.cwd()},bundle:true,write:false,format:'iife',globalName:name}).outputFiles[0]
    report.sources[name]=hash(text)
    await page.addScriptTag({content:text})
  }
  for(const fps of [30,60]){
    const run=await page.evaluate(async({fps,sr,duration,seed})=>{
      async function render(api,focus,calm=false){
        let state=seed
        Math.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
        const ctx=new OfflineAudioContext(2,sr*duration,sr)
        window.AudioContext=function(){return ctx}
        const mix=api.createSound()
        const pressure={load:0,grounded:false}
        const boat={single:true,contacts:[],x:0,y:0,heading:90,depth:180,speed:9,storm:.3,hull:100,
          battle:{own:{drive:0,helm:0,trim:0},pressure}}
        function update(frame){
          const wall=frame/fps
          const t=boat.time=Math.min(12,Math.floor(wall))
          if(!calm){
            pressure.grounded=t>=8
            pressure.load=t<2?0:t<8?Math.min(1,.3+.18*(t-2)):0
            boat.hull=100-Math.max(0,t-5)
          }
          mix.update(boat,wall>=12&&wall<14,wall>=14?0:.65,focus)
        }
        update(0)
        const tasks=[]
        for(let f=1;f<fps*duration;f++)tasks.push(ctx.suspend(f/fps).then(()=>{update(f);return ctx.resume()}))
        const result=await ctx.startRendering()
        await Promise.all(tasks)
        return [result.getChannelData(0),result.getChannelData(1)]
      }
      const calm=await render(window.current,'mix',true)
      const prior=await render(window.previous,'mix')
      const standard=await render(window.current,'mix')
      const rows={}
      for(const mode of ['mix','hull','drive','water']){
        const stereo=mode==='mix'?standard:await render(window.current,mode)
        const windows={}
        for(const [phase,from,to] of [['calm',0,2],['pressure',2,6],['damage',6,8],['grounding',8,12],['pause',12,14],['mute',14,16]]){
          let power=0,left=0,right=0,peak=0,before=0,oldDelta=0,calmDelta=0,mixDelta=0,tail=0
          for(let c=0;c<2;c++)for(let i=from*sr;i<to*sr;i++){
            const x=stereo[c][i]
            peak=Math.max(peak,Math.abs(x))
            power+=x*x
            if(c===0)left+=x*x
            else right+=x*x
            before+=prior[c][i]**2
            oldDelta+=(x-prior[c][i])**2
            calmDelta+=(x-calm[c][i])**2
            mixDelta+=(x-standard[c][i])**2
            if(i>=to*sr-sr/4)tail+=x*x
          }
          const rms=(x,d=(to-from)*2*sr)=>+Math.sqrt(x/d).toFixed(8)
          windows[phase]={rms:rms(power),left:rms(2*left),right:rms(2*right),peak:+peak.toFixed(8),
            previous:rms(before),deltaPrevious:rms(oldDelta),deltaCalm:rms(calmDelta),deltaMix:rms(mixDelta),tail:rms(tail,sr/2)}
        }
        rows[mode]=windows
      }
      if(fps===60){
        const pcm=new Int16Array(duration*sr*2)
        for(let i=0;i<sr*duration;i++)for(let c=0;c<2;c++)pcm[2*i+c]=Math.round(32767*standard[c][i])
        window.pcm=new Uint8Array(pcm.buffer)
      }
      return {fps,rows}
    },{fps,sr,duration,seed:report.seed})
    report.runs.push(run)
    console.log(fps,run.rows.mix)
    for(const [mode,w] of Object.entries(run.rows)){
      assert.ok(Object.values(w).every(x=>Number.isFinite(x.rms)&&x.peak<1))
      assert.ok(w.mute.tail<.00001)
      assert.ok(w.pause.tail<w.calm.rms)
      if(mode!=='mix')assert.ok(w.grounding.deltaMix>.0001)
    }
    const {calm,pressure,grounding}=run.rows.mix
    assert.ok(calm.deltaPrevious<.00001)
    assert.ok(pressure.deltaCalm>.0001)
    assert.ok(grounding.deltaCalm>.0001)
  }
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
  await writeFile(out+'/hull.wav',wav)
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}finally{await browser.close()}
