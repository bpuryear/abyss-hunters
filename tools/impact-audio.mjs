// #397 #22. Hold noise, room tone and output level constant across impacts.
import {chromium} from 'playwright-core'
import {buildSync} from 'esbuild'
import {execFileSync} from 'node:child_process'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const out=process.env.OUT||'results/impact-audio'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
const sr=44100,report={browser:browser.version(),sr,reference:'93b3f19a',runs:[]}
try{
  const p=await browser.newPage({offline:true,viewport:{width:1440,height:900}})
  for(const previous of [true,false]){
    const contents=previous?execFileSync('git',['show',report.reference+':sound.js'],{encoding:'utf8'}):"export * from './sound.js'"
    const code=buildSync({stdin:{contents,resolveDir:process.cwd()},bundle:true,write:false,format:'iife',globalName:'mixer'}).outputFiles[0].text
    await p.addScriptTag({content:code})
    for(const name of previous?['breach']:['breach','torpedoHit','torpedoPass','muted']){
      const {pcm,...metrics}=await p.evaluate(async({name,sr})=>{
        let seed=7
        Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
        const ctx=new OfflineAudioContext(2,sr*4,sr)
        window.AudioContext=function(){return ctx}
        const mix=mixer.createSound()
        mix.update(null,true,name==='muted'?0:.65)
        const cue=ctx.suspend(.5).then(()=>{
          mix.cue(name==='muted'?'torpedoHit':name)
          return ctx.resume()
        })
        const result=await ctx.startRendering()
        await cue
        const channels=[result.getChannelData(0),result.getChannelData(1)]
        let peak=0,pcm=''
        for(let i=0;i<result.length;i++)for(const c of channels){
          peak=Math.max(peak,Math.abs(c[i]))
          const sample=Math.round(c[i]*32767)
          pcm+=String.fromCharCode(sample&255,(sample>>8)&255)
        }
        function rms(from,to,low=false){
          let power=0
          for(const c of channels){
            let y=0
            for(let i=from*sr;i<to*sr;i++){
              y+=(1-Math.exp(-2*Math.PI*150/sr))*(c[i]-y)
              power+=(low?y:c[i])**2
            }
          }
          return Math.sqrt(power/(2*(to-from)*sr))
        }
        return {peak,attack:rms(.5,1),low150:rms(.5,1,true),tail:rms(3.75,4),pcm:btoa(pcm)}
      },{name,sr})
      report.runs.push({previous,name,...metrics})
      console.log(previous,name,metrics)
      assert.ok(metrics.peak<1)
      const raw=Buffer.from(pcm,'base64')
      if(previous)continue
      if(name==='breach')assert.ok(Math.abs(metrics.attack/report.runs[0].attack-1)<.05)
      else if(name==='muted')assert.equal(metrics.peak,0)
      else if(name==='torpedoHit')assert.ok(metrics.low150>2*report.runs[0].low150)
      if(name!=='muted')execFileSync('ffmpeg',['-v','error','-f','s16le','-ar',String(sr),'-ac','2','-i','-','-y',out+'/'+name+'.wav'],{input:raw})
    }
  }
  report.seed=7
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}finally{await browser.close()}
