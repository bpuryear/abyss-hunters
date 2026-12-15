// BUILD=dist/Abyss.html OUT=results/beat-audio49 node tools/beat-audio49.mjs
// Observe scheduled Web Audio calls in the packaged game, not audible output.
// Playwright controls animation time. AudioContext.currentTime runs separately.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/beat-audio49')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']})
const errors=[],checks=[]
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  await p.clock.install({time:new Date('2026-01-01T00:00:00Z')})
  await p.addInitScript(()=>{
    const pitches=new WeakMap()
    const set=AudioParam.prototype.setValueAtTime
    const start=OscillatorNode.prototype.start,stop=OscillatorNode.prototype.stop
    const voices=new WeakMap()
    window.beatVoices=[]
    AudioParam.prototype.setValueAtTime=function(value,at){
      const result=set.call(this,value,at)
      if([880,1763,660,990,280].includes(value))pitches.set(this,value)
      return result
    }
    OscillatorNode.prototype.start=function(...args){
      const now=this.context.currentTime
      const result=start.apply(this,args)
      const hz=pitches.get(this.frequency)
      if(hz){
        const voice={hz,start:args[0],delay:args[0]-now}
        voices.set(this,voice)
        window.beatVoices.push(voice)
      }
      return result
    }
    OscillatorNode.prototype.stop=function(...args){
      const result=stop.apply(this,args)
      const voice=voices.get(this)
      if(voice)voice.duration=args[0]-voice.start
      return result
    }
  })
  await p.goto(url)
  await p.locator('[data-act=ocean]').evaluate(b=>{
    b.click()
    const pause=document.querySelector('[data-act=pause]')
    if(!pause.classList.contains('active'))pause.click()
  })
  await p.waitForSelector('#sea:visible')
  await p.click('[data-act=chart]')
  await p.waitForSelector('#sea',{state:'hidden'})
  await p.clock.pauseAt(new Date('2026-01-01T01:00:00Z'))
  const click=action=>p.locator('[data-act='+action+']:visible').last().evaluate(b=>b.click())
  const expected={
    quiet:[],beatOpen:[[880,0,.63],[1763,0,.21],[880,.18,.45]],
    beatHit:[[660,0,.22],[990,.07,.39]],beatMiss:[[280,0,.26]]
  }
  async function check(label,cue='quiet'){
    const state=await p.evaluate(()=>{
      const beat=document.querySelector('[data-act=beat]')
      return {time:document.querySelector('#clock').textContent.slice(0,5),
        ready:beat.classList.contains('ready'),disabled:beat.disabled,
        button:beat.textContent,notes:[...document.querySelectorAll('#notes b')].map(n=>n.className),
        voices:window.beatVoices.splice(0)}
    })
    if(cue==='edge')cue=state.ready?'beatOpen':'quiet'
    checks.push({label,cue,...state})
    const signature=expected[cue]
    assert.deepEqual(state.voices.map(v=>v.hz),signature.map(v=>v[0]),label+' '+state.time)
    for(const [i,v] of state.voices.entries()){
      const [,delay,duration]=signature[i]
      assert.ok(Math.abs(v.delay-delay)<.04,label+' onset '+v.hz)
      assert.ok(Math.abs(v.duration-duration)<.001,label+' duration '+v.hz)
    }
    return state
  }
  await click('fire')
  assert.ok(await p.isVisible('#wakeRun'))
  await p.keyboard.press('f')
  await p.clock.fastForward(1000)
  const held=await check('paused input')
  assert.equal(held.time,'00:00')
  assert.ok(held.disabled)
  await click('pause')
  let first
  for(let tick=1;tick<=12;tick++){
    await p.clock.fastForward(1000)
    first=await check('first sweep','edge')
    if(first.ready)break
  }
  assert.ok(first.ready,'first opening did not appear')
  // A second displayed frame in the same open window must not ring again.
  await p.clock.fastForward(250)
  assert.ok((await check('same opening')).ready)
  await p.keyboard.press('f')
  const hit=await check('accepted input','beatHit')
  assert.equal(hit.time,first.time)
  assert.equal(hit.notes[0],'hit')
  await p.keyboard.press('f')
  await check('duplicate input')
  let next
  for(let tick=1;tick<=12;tick++){
    await p.clock.fastForward(1000)
    next=await check('advance to second')
    if(next.notes[1]==='current')break
  }
  assert.equal(next.notes[1],'current')
  assert.equal(next.ready,false)
  await p.keyboard.press('f')
  assert.equal((await check('ignored early input')).notes[1],'current')
  for(let tick=1;tick<=12;tick++){
    await p.clock.fastForward(1000)
    next=await check('second sweep','edge')
    if(next.ready)break
  }
  assert.ok(next.ready,'second opening did not appear')
  await p.clock.fastForward(1000)
  assert.ok((await check('still open')).ready)
  await p.clock.fastForward(1000)
  const miss=await check('first tick after expiry','beatMiss')
  assert.equal(miss.notes[1],'miss')
  assert.ok(miss.disabled)
  await p.keyboard.press('f')
  await check('ignored late input')
  await p.clock.fastForward(250)
  await check('same expired window')
  assert.deepEqual(errors,[])
  console.log('PASS',checks.filter(c=>c.voices.length).map(c=>[c.time,c.cue]),build,out)
}finally{
  await browser.close()
  await writeFile(resolve(out,'audio.json'),JSON.stringify({checks,errors},null,2)+'\n')
}
