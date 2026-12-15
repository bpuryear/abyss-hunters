// Run node tools/crew-audio-check.js with CHROME set to a Chromium executable.
// No dev server or audio device required. Load the production modules unchanged.
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright-core'

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try {
  const page=await browser.newPage()
  await page.route('**/*',route=>{
    const path=new URL(route.request().url()).pathname
    if(path==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html>'})
    if(!['/sound.js','/hull-audio.js','/rough-water.js','/crew-audio.js'].includes(path))return route.abort()
    return route.fulfill({path:fileURLToPath(new URL('..'+path,import.meta.url)),contentType:'text/javascript'})
  })
  await page.goto('http://localhost/')
  const metrics=await page.evaluate(async()=>{
    const {createSound}=await import('/sound.js')
    const sampleRate=48000
    const names=['crewAck','crewCancel','crewStart']
    const s={time:0,depth:38,speed:8,hull:100,storm:.35,contacts:[]}
    async function render(volume,cues) {
      // Identical ambient noise permits a sample-by-sample comparison.
      let seed=1987
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
      const ctx=new OfflineAudioContext(2,5*sampleRate,sampleRate)
      window.AudioContext=function(){return ctx}
      const audio=createSound()
      audio.update(s,false,volume)
      // All suspend times are aligned to a 128-frame render quantum.
      const timeline=[
        [1,()=>audio.update(s,true,volume)],
        ...names.map((name,i)=>[1.6+i*.6,()=>{if(cues)audio.cue(name)}]),
        [3.4,()=>audio.update(s,false,volume)],
        [4,()=>audio.update(s,false,0)],
        [4.6,()=>audio.cue('crewStart')]
      ]
      const steps=timeline.map(([time,action])=>ctx.suspend(time).then(()=>{
        action()
        if(ctx.state==='suspended')return ctx.resume()
      }))
      const mix=await ctx.startRendering()
      await Promise.all(steps)
      return [mix.getChannelData(0),mix.getChannelData(1)]
    }
    function samples(mix,from,to,baseline){
      let peak=0,sum=0,n=0
      for(const [j,data] of mix.entries()){
        for(let i=Math.round(from*sampleRate);i<Math.round(to*sampleRate);i++){
          const v=data[i]-(baseline?.[j][i]??0)
          peak=Math.max(peak,Math.abs(v))
          sum+=v*v
          n++
        }
      }
      return {peak,rms:Math.sqrt(sum/n)}
    }
    const results=[]
    for(const volume of [0,.25,1]){
      const baseline=await render(volume,false)
      const mix=await render(volume,true)
      const cues=names.map((name,i)=>{
        const start=1.6+i*.6
        return {name,...samples(mix,start,start+.4,baseline),
          tail:samples(mix,start+.42,start+.58,baseline).peak}
      })
      results.push({volume,cues,peak:samples(mix,0,5).peak,
        playing:samples(baseline,.6,1).rms,paused:samples(baseline,2,3).rms,
        resumed:samples(baseline,3.8,4).rms,muted:samples(mix,4.6,5).peak})
    }
    return results
  })
  console.log(JSON.stringify({chromium:browser.version(),sampleRate:48000,channels:2,metrics},null,2))
  const [silent,quiet,full]=metrics
  assert.equal(silent.peak,0)
  for(const m of [quiet,full]){
    assert.ok(m.peak<1 && m.muted<1e-6,'clipping or mute leakage')
    assert.ok(m.paused<m.playing*.5 && m.resumed>2*m.paused,'pause transition')
    for(const cue of m.cues){
      assert.ok(cue.peak>.004 && cue.tail<.001,cue.name+' onset or tail')
    }
  }
  for(const [i,cue] of quiet.cues.entries()){
    const ratio=cue.rms/full.cues[i].rms
    assert.ok(ratio>.19 && ratio<.31,cue.name+' volume response')
  }
} finally {
  await browser.close()
}
