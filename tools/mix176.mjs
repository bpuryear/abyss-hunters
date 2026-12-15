// Wall-clock check of the shipped stereo output. The hidden-tab phase emulates
// the visibility event and RAF suspension, not OS window management.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core176/mix'
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const log={sha256:createHash('sha256').update(body).digest('hex'),browser:b.version(),errors:[],units:'Peak and RMS across stereo samples after output limiter, before hardware output. Visibility and RAF suspension simulated.'}
try{
  const p=await b.newPage({viewport:{width:1280,height:720}})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(()=>{
    const connect=AudioNode.prototype.connect
    AudioNode.prototype.connect=function(target,...args){
      const result=connect.call(this,target,...args)
      if(target===this.context.destination){
        const splitter=this.context.createChannelSplitter(2)
        this.connect(splitter)
        window.meters=[0,1].map(i=>{
          const a=this.context.createAnalyser()
          a.fftSize=8192
          splitter.connect(a,i)
          return a
        })
      }
      return result
    }
    const raf=window.requestAnimationFrame.bind(window)
    let held=false
    const queued=[]
    window.requestAnimationFrame=f=>raf(t=>held?queued.push(f):f(t))
    window.simulateHidden=value=>{
      held=value
      if(value)Object.defineProperty(document,'hidden',{configurable:true,value:true})
      else delete document.hidden
      document.dispatchEvent(new Event('visibilitychange'))
      if(!value)for(const fn of queued.splice(0))raf(fn)
    }
  })
  await p.goto('http://localhost/play')
  const act=id=>p.locator('[data-act='+id+']:visible').click()
  await act('ocean')
  await act('chart')
  const pause=()=>p.isVisible('[data-act=pause].active')
  if(await pause())await act('pause')
  await p.waitForFunction(()=>window.meters?.[0].context.state==='running')
  async function capture(name,delay=1300){
    await p.waitForTimeout(delay)
    log[name]=await p.evaluate(async()=>{
      const ctx=window.meters[0].context
      let power=0,peak=0,n=0
      const start=ctx.currentTime
      const a=new Float32Array(window.meters[0].fftSize)
      for(let i=0;i<4;i++){
        if(i)await new Promise(resolve=>setTimeout(resolve,200))
        for(const meter of window.meters){
          meter.getFloatTimeDomainData(a)
          for(const x of a){
            power+=x*x
            peak=Math.max(peak,Math.abs(x))
            n++
          }
        }
      }
      return {rms:Math.sqrt(power/n),peak,audioSeconds:ctx.currentTime-start,sampleRate:ctx.sampleRate,
        paused:!!document.querySelector('[data-act=pause].active'),hidden:document.hidden,
        muted:document.querySelector('#muted')?.checked,clock:document.querySelector('#clock').innerText}
    })
    console.log(name,log[name])
    assert.ok(log[name].audioSeconds>.2)
  }
  await capture('running',2600)
  await act('pause')
  await capture('paused')
  await act('menu')
  await act('settings')
  await p.check('#muted')
  await capture('mute')
  await p.uncheck('#muted')
  await capture('unmute')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#panel',{state:'hidden'})
  if(await pause())await act('pause')
  await capture('restored')
  await p.evaluate(()=>window.simulateHidden(true))
  await capture('hidden')
  await p.evaluate(()=>window.simulateHidden(false))
  await capture('visible')
  assert.deepEqual(log.errors,[])
  assert.ok(!log.running.paused&&log.running.rms>1e-5)
  assert.ok(log.paused.paused&&log.paused.rms>1e-6&&log.paused.rms<log.running.rms)
  assert.ok(log.mute.muted&&log.mute.peak<1e-5)
  assert.ok(!log.unmute.muted&&log.unmute.rms>1e-6)
  assert.ok(!log.restored.paused&&log.restored.rms>1e-5)
  assert.ok(log.hidden.hidden&&log.hidden.paused&&log.hidden.peak<1e-5)
  assert.ok(!log.visible.hidden&&log.visible.paused&&log.visible.rms>1e-6)
  log.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
  await b.close()
}
