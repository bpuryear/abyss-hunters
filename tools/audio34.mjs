// Run from project root. BUILD=../Abyss-0.33.0.html OUT=/tmp/base34 node tools/audio34.mjs
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/audio34')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
  p.setDefaultTimeout(60000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  await p.addInitScript(()=>{
    // Tap the final mix in parallel with the original destination. Leave every game connection intact.
    const connect=AudioNode.prototype.connect
    AudioNode.prototype.connect=function(...args){
      const result=Reflect.apply(connect,this,args)
      if(args[0]===this.context.destination){
        const ctx=this.context,split=ctx.createChannelSplitter(2)
        connect.call(this,split)
        const channels=[0,1].map(i=>{
          const meter=ctx.createAnalyser()
          meter.fftSize=16384
          meter.smoothingTimeConstant=0
          split.connect(meter,i)
          return meter
        })
        window.readMix=()=>{
          const data=new Float32Array(channels[0].fftSize)
          let peak=0,total=0,high=0
          for(const meter of channels){
            meter.getFloatTimeDomainData(data)
            for(const x of data){peak=Math.max(peak,Math.abs(x));total+=x*x}
            // Broad upper band to help compare sustained water noise across builds.
            const db=new Float32Array(meter.frequencyBinCount)
            meter.getFloatFrequencyData(db)
            for(let k=Math.ceil(1000*data.length/ctx.sampleRate);k<db.length;k++)high+=10**(db[k]/10)
          }
          return {state:ctx.state,sampleRate:ctx.sampleRate,audioTime:ctx.currentTime,peak,rms:Math.sqrt(total/data.length/2),upperBand:Math.sqrt(high/2)}
        }
      }
      return result
    }
  })
  await p.goto(url)
  const click=name=>p.locator('[data-act="'+name+'"]:visible').last().click()
  const clock=async()=> (await p.innerText('#clock')).slice(0,5)
  const readings={}
  async function sample(label,settle=1.5){
    const data=await p.evaluate(async delay=>{
      const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
      const start=window.readMix()
      if(start.state!=='running')throw Error('Audio context '+start.state)
      await wait(delay*1000)
      const frames=[]
      for(let i=0;i<3;i++){
        frames.push(window.readMix())
        if(i<2)await wait(400)
      }
      return {elapsed:frames.at(-1).audioTime-start.audioTime,frames}
    },settle)
    assert.ok(data.elapsed>settle*.7,'Audio clock stalled')
    const avg=key=>data.frames.reduce((v,f)=>v+f[key],0)/data.frames.length
    const result=readings[label]={clock:await clock(),rms:avg('rms'),upperBand:avg('upperBand'),peak:Math.max(...data.frames.map(f=>f.peak)),...data}
    console.log(label,result.clock,'RMS',result.rms.toExponential(4),'upper',result.upperBand.toExponential(4),'peak',result.peak.toFixed(4))
    return result
  }
  await click('single')
  await p.waitForSelector('#sea:visible')
  await click('chart')
  const clear=await sample('clear',5)
  assert.ok(clear.rms>.001)
  for(let i=0;i<8&&await clock()<'01:15';i++){
    await click('nextEvent')
    await p.waitForSelector('[data-act=pause].active')
  }
  assert.equal(await clock(),'01:15')
  assert.match(await p.innerText('#faults'),/slow turns/i)
  await p.click('[data-rate="1"]')
  await click('pause')
  // Let the one-shot breach sound end before measuring steady playback.
  const running=await sample('running',4)
  assert.ok(await clock()>'01:15')
  await click('pause')
  const held=await clock()
  const paused=await sample('paused')
  assert.equal(await clock(),held)
  const mute=async value=>{
    await click('menu')
    await click('settings')
    await p.locator('#muted').setChecked(value)
    await click('close')
    await click('pause')
  }
  await mute(true)
  const muted=await sample('muted')
  assert.ok(await clock()>held)
  await click('pause')
  const before=await clock()
  await mute(false)
  const resumed=await sample('resumed',2)
  assert.ok(await clock()>before)
  await click('pause')
  const saved=await clock()
  await click('menu')
  await click('saveBattle')
  await p.waitForFunction(()=>document.querySelector('#panel h2').innerText==='Battle saved')
  await p.reload()
  await click('continueBattle')
  assert.equal(await clock(),saved)
  assert.ok(await p.isVisible('[data-act=pause].active'))
  await click('pause')
  const restored=await sample('restored',5)
  assert.ok(restored.rms>.001&&await clock()>saved)
  await writeFile(resolve(out,'mix.json'),JSON.stringify({build,readings,errors},null,2))
  assert.ok(running.rms>.001&&resumed.rms>.001,'Expected sustained output during play')
  assert.ok(paused.rms<running.rms*.5,'Expected pause attenuation')
  assert.ok(muted.peak<.00001,'Expected silence while muted')
  assert.ok(Object.values(readings).every(r=>r.peak<1),'Clipping in sampled windows')
  assert.deepEqual(errors,[])
  console.log('PASS',build,out)
}finally{await browser.close()}
