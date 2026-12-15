// Matched stereo depth changes through the production mixer at 30 and 60 updates/s.
import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
// CACHE=1 checks for parity with the last uncached mixer instead of
// testing the introduction of the original depth sounds.
const cache=process.env.CACHE==='1'
const dir=process.env.OUT||(cache?'/tmp/audio154':'/tmp/audio138')
await mkdir(dir,{recursive:true})
const sources={'old.js':process.env.BASE?await readFile(process.env.BASE):execFileSync('git',['show',cache?'dc1e182:sound.js':'451db3c:sound.js'])}
for(const f of ['sound.js','hull-audio.js','crew-audio.js','rough-water.js'])sources[f]=await readFile(f)
const sr=48000,length=12
const browser=await chromium.launch({executablePath:'/usr/bin/chromium'})
try{
  const p=await browser.newPage()
  await p.route('**/*',r=>{
    const key=new URL(r.request().url()).pathname.slice(1)
    if(!key)return r.fulfill({body:'<!doctype html>',contentType:'text/html'})
    return Object.hasOwn(sources,key)?r.fulfill({body:sources[key],contentType:'text/javascript'}):r.abort()
  })
  await p.goto('http://localhost/')
  const report={sr,length,chromium:browser.version(),sourceHashes:Object.fromEntries(Object.entries(sources).map(([k,v])=>[k,createHash('sha256').update(v).digest('hex')])),runs:[]}
  for(const fps of [30,60])for(const rate of [1,4])for(const interrupted of [false,true]){
    const row=await p.evaluate(async({fps,rate,sr,length,interrupted,cache})=>{
      const counts=[]
      const original=AudioParam.prototype.setTargetAtTime
      AudioParam.prototype.setTargetAtTime=function(...args){
        counts[counts.length-1]++
        return original.apply(this,args)
      }
      async function render(path){
        counts.push(0)
        const {createSound}=await import(path)
        let seed=22
        Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
        const ctx=new OfflineAudioContext(2,sr*length,sr)
        window.AudioContext=function(){return ctx}
        const sound=createSound()
        const s={speed:9,time:0,hull:100,storm:.35,depth:38,contacts:[]}
        function update(i){
          const wall=i/fps,t=Math.floor(wall*rate)
          s.time=t
          s.depth=38+Math.min(3*rate,Math.max(0,t-2*rate+1))-Math.min(3*rate,Math.max(0,t-6*rate+1))
          if(interrupted){
            if(cache){
              s.single=true
              s.battle={pumping:wall>=3&&wall<9,own:{drive:wall<2||wall>=10?0:wall<6?1:2}}
            }
            s.time=t-Math.min(rate,Math.max(0,t-4*rate))
            s.depth=38+s.time
            sound.update(s,wall>=4&&wall<5,wall>=7&&wall<8?0:.65)
          }else sound.update(s,wall>=9&&wall<10,wall>=11?0:.65)
        }
        update(0)
        const pending=[]
        for(let i=1;i<fps*length;i++)pending.push(ctx.suspend(i/fps).then(()=>{update(i);return ctx.resume()}))
        const buffer=await ctx.startRendering()
        await Promise.all(pending)
        return [buffer.getChannelData(0),buffer.getChannelData(1)]
      }
      const a=await render('/old.js'),b=await render('/sound.js')
      AudioParam.prototype.setTargetAtTime=original
      const frames=[]
      const pcm=new Int16Array(sr*length*2)
      for(let sec=0;sec<length;sec++){
        let power=0,prior=0,delta=0,peak=0,tail=0,tailDelta=0
        for(let i=sec*sr;i<(sec+1)*sr;i++)for(let c=0;c<2;c++){
          const v=b[c][i]
          pcm[2*i+c]=Math.round(32767*v)
          power+=v*v
          prior+=a[c][i]**2
          delta+=(v-a[c][i])**2
          if(i>=(sec+.75)*sr){tail+=v*v;tailDelta+=(v-a[c][i])**2}
          peak=Math.max(peak,Math.abs(v))
        }
        frames.push({sec,peak,oldRms:Math.sqrt(prior/(2*sr)),tail:Math.sqrt(2*tail/sr),tailDelta:Math.sqrt(2*tailDelta/sr),rms:Math.sqrt(power/(2*sr)),difference:Math.sqrt(delta/(2*sr))})
      }
      window.pcm=new Uint8Array(pcm.buffer)
      return {fps,rate,frames,interrupted,counts}
    },{fps,rate,sr,length,interrupted,cache})
    report.runs.push(row)
    console.log(fps,rate,row.frames.map(f=>f.difference.toFixed(5)).join(' '))
    assert.ok(row.frames.every(f=>f.peak<1))
    if(cache){
      const [before,after]=row.counts
      assert.ok(after<before/2)
      // Compare per-second stereo levels, including interruptions and mute.
      assert.ok(row.frames.every(f=>Math.abs(f.rms-f.oldRms)<.0001))
      assert.ok(row.frames.every(f=>f.difference<.0001))
      assert.ok(row.frames[interrupted?7:11].tail<.00001)
      continue
    }
    if(interrupted){
      assert.ok(row.frames[3].tailDelta>.001)
      assert.ok(row.frames[4].tailDelta<.0001)
      assert.ok(row.frames[6].tailDelta>.001)
      assert.ok(row.frames[7].tail<.00001)
      assert.ok(row.frames[8].tailDelta>.001)
      continue
    }
    assert.ok(row.frames[1].difference<1e-7)
    for(const i of [3,4,7,8])assert.ok(row.frames[i].difference>.001)
    assert.ok(row.frames[11].rms<.01)
    if(fps===60&&rate===1){
      const size=4*sr*length,wav=Buffer.alloc(44+size)
      wav.write('RIFF');wav.writeUInt32LE(size+36,4);wav.write('WAVEfmt ',8)
      for(const [at,n] of [[16,16],[24,sr],[28,4*sr],[40,size]])wav.writeUInt32LE(n,at)
      for(const [at,n] of [[20,1],[22,2],[32,4],[34,16]])wav.writeUInt16LE(n,at)
      wav.write('data',36)
      for(let i=0;i<size;i+=32768){
        const part=await p.evaluate(i=>btoa(String.fromCharCode(...window.pcm.subarray(i,i+32768))),i)
        Buffer.from(part,'base64').copy(wav,44+i)
      }
      await writeFile(dir+'/depth.wav',wav)
    }
  }
  await writeFile(dir+'/report.json',JSON.stringify(report,null,2)+'\n')
}finally{await browser.close()}
