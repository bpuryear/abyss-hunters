// #389. Same last-second patch order at Sable and while inspecting the flight.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'
import {clock} from '../operations.js'

const out=process.env.OUT||'results/paused-order',url='http://localhost/play'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const before=(await readFile('docs/evidence/patch-water/before.json','utf8')).trim()
const replay=value=>loadCaptain({getItem:()=>value}).replay
const original=replay(before)
const helm=s=>[s.targetHeading,s.targetSpeed,s.targetDepth,s.battle.guided]
const hash=value=>createHash('sha256').update(value).digest('hex')
const baseline=process.argv.includes('--baseline')
const report={baseline,sha256:hash(body),before:hash(before),runs:[],errors:[],passed:false}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
async function play(chart,view){
  const viewport=chart?{width:1440,height:900}:{width:1920,height:1080}
  const scale=chart?120:150
  const name=(chart?'chart-pointer':'exterior-keys')+(view?'-flight':'-sable')
  const run={name,viewport,scale}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale,muted:true,reduceMotion:true})},{name:captainKey,value:before}]}
  ]}})
  p.setDefaultTimeout(45000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const shot=phase=>p.screenshot({path:out+'/'+name+'-'+phase+'.jpg',quality:89})
  const journal=()=>p.evaluate(key=>localStorage.getItem(key),captainKey)
  const pause='[data-act=pause]'
  async function use(selector){
    const control=p.locator(selector+':visible')
    if(!chart)return control.press('Enter')
    const {x,y,width,height}=await control.boundingBox()
    await p.mouse.click(x+width/2,y+height/2)
  }
  async function sample(phase){
    const data=run[phase]=await p.evaluate(()=>{
      const crew=document.querySelector('#crewCall'),focus=document.activeElement
      const bounds=[crew,...crew.querySelectorAll('button'),focus].filter(el=>el.getClientRects().length).map(el=>{
        const {x,y,width,height}=el.getBoundingClientRect()
        const clear=el.contains(document.elementFromPoint(x+width/2,y+height/2))
        return {id:el.dataset.act||el.id,x,y,width,height,clear}
      })
      return {crew:crew.innerText,focus:focus.dataset.act||focus.id,mode:document.querySelector('#watch').dataset.mode,bounds}
    })
    data.clock=await p.innerText('#clock')
    data.paused=await p.isVisible(pause+'.active')
    console.log(name,phase,data.clock,data.paused,data.focus,data.crew)
    await shot(phase)
    for(const b of data.bounds){
      assert.ok(b.clear&&b.x>=0&&b.y>=0&&b.x+b.width<=viewport.width&&b.y+b.height<=viewport.height,b.id)
    }
    return data
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    if(!chart)await p.keyboard.press('v')
    await p.clock.fastForward(100)
    if(view)await use('#crewCall [data-act=viewFlight]')
    await p.clock.fastForward(3000)
    const held=await sample('held')
    assert.equal(held.mode,view?'observer':'own')
    if(view)assert.equal(held.focus,'returnSable')
    assert.ok(held.paused)
    assert.equal(held.clock,clock(143))
    assert.match(held.crew,/Decide in 1s · Timer paused/)
    assert.equal(await journal(),before)
    await use('#crewCall [data-act=patch]')
    await p.clock.fastForward(3000)
    const ordered=await sample('ordered')
    assert.equal(ordered.focus,'ownSystems')
    assert.equal(ordered.mode,held.mode)
    await p.keyboard.press('Escape')
    if(!await p.isVisible('[data-act=leaveCareer]'))await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await journal()
    run.saved=hash(saved)
    const {state,inputs}=replay(saved)
    run.save={time:state.time,kits:state.repairs,patch:state.battle.patch,orders:helm(state),input:inputs.at(-1)}
    assert.equal(state.time,143)
    assert.equal(state.repairs,1)
    assert.equal(state.repairs,original.state.repairs-1)
    assert.deepEqual(helm(state),helm(original.state))
    assert.deepEqual(state.battle.patch,{key:'drive',remaining:30})
    assert.deepEqual(inputs,[...original.inputs,[143,'patch',null]])
    await p.reload()
    await use('#continueCareer')
    await p.clock.fastForward(100)
    const continued=await sample('continued')
    for(const phase of [ordered,continued]){
      assert.equal(phase.clock,clock(143))
      assert.ok(phase.paused)
      assert.match(phase.crew,/Sable · Drive patch · 30 s/)
      assert.doesNotMatch(phase.crew,/Decide in|Skip this breach|hunting/i)
      if(baseline)assert.doesNotMatch(phase.crew,/Paused/i)
      else{
        assert.match(phase.crew,/^Sable · Drive patch · 30 s · Paused/)
        assert.match(phase.crew,/4 kn cap · pumps off · 9 kn order kept/)
        assert.ok(phase.crew.includes('Helicopter overhead · Intent unknown.'))
      }
    }
    assert.equal(await journal(),saved)
    await use(pause)
    await p.clock.fastForward(1000)
    const resumed=await sample('resumed')
    assert.equal(resumed.clock,clock(144))
    assert.ok(!resumed.paused)
    assert.match(resumed.crew,/Helicopter hunting/)
    assert.match(resumed.crew,/Drive patch · 29 s/)
    assert.doesNotMatch(resumed.crew,/Paused/i)
    await p.keyboard.press('k')
    const watch=await p.innerText('#allLog')
    run.receipts=watch.split('Emergency crew on drive. Pumps offline.').length-1
    assert.equal(run.receipts,1)
    assert.doesNotMatch(watch,/Drive patch (skipped|timed out)/)
    return run
  }finally{await p.close()}
}
try{
  report.browser=browser.version()
  for(const chart of [true,false]){
    const own=await play(chart,false),flight=await play(chart,true)
    assert.equal(own.saved,flight.saved)
    assert.equal(own.saved,report.runs[0].saved)
    for(const phase of ['held','ordered','continued','resumed']){
      assert.equal(own[phase].crew.replace('\nView helicopter',''),flight[phase].crew.replace('\nView helicopter',''))
    }
    for(const id of ['patch','declinePatch']){
      assert.deepEqual(own.held.bounds.find(b=>b.id===id),flight.held.bounds.find(b=>b.id===id))
    }
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
