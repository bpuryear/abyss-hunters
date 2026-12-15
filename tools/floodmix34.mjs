// From the project root, run node tools/floodmix34.mjs.
// Set CHROME to override /usr/bin/chromium. WAV=/tmp/flood.wav optionally
// saves the full Drive → Drive + Trim → pause → resume → seal → reopen → mute mix.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {writeFile} from 'node:fs/promises'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  const page=await browser.newPage()
  await page.route('**/*',route=>{
    const path=new URL(route.request().url()).pathname
    if(path==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html>'})
    if(!['/sound.js','/hull-audio.js','/rough-water.js','/crew-audio.js'].includes(path))return route.abort()
    return route.fulfill({path:resolve(path.slice(1)),contentType:'text/javascript'})
  })
  await page.goto('http://localhost/')
  const {metrics,wav}=await page.evaluate(async save=>{
    const {createSound}=await import('/sound.js')
    const rate=48000,duration=10
    async function render(bays,volume=1,remaining=0){
      // Restart the noise field on every pass. Matching depth, hull and clock
      // keep automatic cues in phase. Only leak marks differ in the dry pass.
      let seed=1987
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
      const ctx=new OfflineAudioContext(2,duration*rate,rate)
      window.AudioContext=function(){return ctx}
      const audio=createSound()
      const own={drive:0,helm:0,trim:0,water:0,rooms:[0,0,0]}
      const s={single:true,time:0,depth:38,speed:8,hull:100,storm:.35,contacts:[],battle:{own}}
      if(remaining)s.battle.patch={key:"helm",remaining}
      function update(time,marks,paused=false,mute=false){
        s.time=Math.floor(time)
        for(const key of ['drive','helm','trim'])own[key]=marks[key]??0
        audio.update(s,paused,mute?0:volume)
      }
      update(0,{})
      const pair=bays.drive?{...bays,trim:2}:bays
      // All times are integer multiples of a 128-frame rendering quantum.
      const timeline=[[.8,bays],[2,pair],[3.2,pair,true],[4.4,pair],[5.6,{}],
        [7.2,pair],[8.4,pair,false,true]]
      const tasks=timeline.map(row=>ctx.suspend(row[0]).then(()=>{
        update(...row)
        return ctx.resume()
      }))
      const result=await ctx.startRendering()
      await Promise.all(tasks)
      return [result.getChannelData(0),result.getChannelData(1)]
    }
    function measure(mix,start=0,end=duration,reference){
      let peak=0
      const [left,right]=mix.map((channel,j)=>{
        let sum=0
        const from=Math.round(start*rate),to=Math.round(end*rate)
        for(let i=from;i<to;i++){
          const v=channel[i]-(reference?.[j][i]??0)
          peak=Math.max(peak,Math.abs(v))
          sum+=v*v
        }
        return Math.sqrt(sum/(to-from))
      })
      return {left,right,rms:Math.hypot(left,right)/Math.SQRT2,peak}
    }
    const dry=await render({})
    const mix=await render({drive:1})
    const isolate=(start,end)=>measure(mix,start,end,dry)
    const metrics={
      dry:measure(dry,1.5,1.95),full:measure(mix),before:isolate(0,.78),
      drive:isolate(1.5,1.95),helm:measure(await render({helm:1}),1.5,1.95,dry),
      nearlySealed:measure(await render({helm:1},1,1),1.5,1.95,dry),
      trim:measure(await render({trim:1}),1.5,1.95,dry),
      pair:isolate(2.7,3.15),paused:isolate(3.95,4.35),
      resumed:isolate(5.15,5.55),sealed:isolate(6.8,7.15),
      reopened:isolate(7.95,8.35),muted:measure(mix,9.4,10),
      zero:measure(await render({drive:1},0))
    }
    if(!save)return {metrics}
    const pcm=new DataView(new ArrayBuffer(44+duration*rate*4))
    function text(offset,str){for(let i=0;i<str.length;i++)pcm.setUint8(offset+i,str.charCodeAt(i))}
    text(0,'RIFF');pcm.setUint32(4,pcm.byteLength-8,true);text(8,'WAVEfmt ')
    pcm.setUint32(16,16,true);pcm.setUint16(20,1,true);pcm.setUint16(22,2,true)
    pcm.setUint32(24,rate,true);pcm.setUint32(28,rate*4,true)
    pcm.setUint16(32,4,true);pcm.setUint16(34,16,true)
    text(36,'data');pcm.setUint32(40,pcm.byteLength-44,true)
    for(let i=0;i<duration*rate;i++)for(let ch=0;ch<2;ch++)
      pcm.setInt16(44+i*4+ch*2,Math.round(Math.max(-1,Math.min(1,mix[ch][i]))*32767),true)
    const bytes=new Uint8Array(pcm.buffer)
    let binary=''
    for(let i=0;i<bytes.length;i+=16384)binary+=String.fromCharCode(...bytes.subarray(i,i+16384))
    return {metrics,wav:btoa(binary)}
  },!!process.env.WAV)
  if(wav)await writeFile(process.env.WAV,Buffer.from(wav,'base64'))
  console.log(JSON.stringify({chromium:browser.version(),rate:48000,channels:2,metrics},null,2))
  const m=metrics
  assert.ok(m.full.peak<1&&m.dry.rms>0,'clipping or missing ambience')
  assert.ok(m.before.peak<1e-6,'baseline mismatch')
  for(const name of ['drive','helm','trim','pair','resumed','reopened'])
    assert.ok(m[name].rms>1e-4,name+' leak missing')
  assert.ok(m.drive.left>m.drive.right&&m.trim.right>m.trim.left,'outer stereo placement')
  assert.ok(Math.abs(m.helm.left-m.helm.right)<m.helm.rms*.2,'center stereo placement')
  assert.ok(m.nearlySealed.rms<m.helm.rms*.55&&m.nearlySealed.rms>m.helm.rms*.35,'patch taper')
  assert.ok(m.pair.rms>m.drive.rms,'second leak')
  assert.ok(m.paused.rms<m.pair.rms*.25,'pause attenuation')
  assert.ok(m.sealed.rms<m.resumed.rms*.05,'seal tail')
  assert.ok(m.muted.peak<1e-6&&m.zero.peak===0,'mute leakage')
}finally{await browser.close()}
