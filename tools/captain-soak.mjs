// BUILD=dist/Abyss.html OUT=results/captain-soak node tools/captain-soak.mjs
// No virtual time. --smoke checks the interactions without claiming endurance.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {setTimeout as sleep} from 'node:timers/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'

const smoke=process.argv.includes('--smoke')
const uninterrupted=process.argv.includes('--uninterrupted')
const out=process.env.OUT||'results/captain-soak'+(uninterrupted?'-continuous':'')+(smoke?'-smoke':'')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',width=1440,height=900,scale=120
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-precise-memory-info','--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={smoke,uninterrupted,width,height,scale,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  started:new Date(),activeMs:0,samples:[],saves:[],errors:[],passed:false}
const flush=()=>writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
  {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale,assist:false})}]}
]}})
p.on('pageerror',e=>report.errors.push(e.message))
p.on('crash',()=>report.errors.push('page crashed'))
await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
const press=key=>p.keyboard.press(key),enter=s=>p.locator(s+':visible').press('Enter')
const shot=name=>p.screenshot({path:out+'/'+name+'.jpg',quality:86})
const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
const chart=()=>p.waitForSelector('#game.patrolShell #map:visible')
const read=()=>p.evaluate(()=>{
  const q=s=>document.querySelector(s),[m,s]=q('#clock').innerText.split(':').map(Number)
  return {time:m*60+s,paused:!!q('[data-act=pause].active'),rate:Number(q('[data-rate].active').dataset.rate),
    task:q('#patrolTaskNow').innerText,helm:['heading','speed','depth'].map(id=>+q('#'+id).value)}
})
// Sample frame intervals in the visible chart. Chromium's JS heap excludes GPU memory.
async function monitor(){
  await p.evaluate(()=>{
    let previous
    const intervals=[]
    function frame(now){
      if(previous!==undefined)intervals.push(now-previous)
      previous=now
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
    window.sampleChartFrames=()=>{
      const times=intervals.splice(0).sort((a,b)=>a-b)
      const percentile=q=>times[Math.ceil(times.length*q)-1]??null
      return {frames:times.length,p50:percentile(.5),p95:percentile(.95),max:percentile(1),
        heapBytes:performance.memory?.usedJSHeapSize??null,visible:document.visibilityState==='visible'}
    }
  })
}
async function checkpoint(){
  const before=await read()
  assert.ok(before.paused)
  await press('Escape')
  await enter('#panel [data-act=saveCaptain]')
  await p.getByText('Patrol saved',{exact:true}).waitFor()
  const raw=await slot()
  const saved=loadCaptain({getItem:()=>raw})
  assert.equal(saved.replay.state.time,before.time)
  const {ferry,stormAt}=saved.replay.state.battle.career
  if(before.time>=900)assert.equal(ferry.responder,'Lark')
  if(before.time>=1200)assert.equal(stormAt,1200)
  const start=performance.now()
  await p.reload()
  await p.locator('#continueCareer').focus()
  const hint=await p.innerText('#menuHint')
  assert.match(hint,/East exit selected/)
  await enter('#continueCareer')
  await chart()
  assert.deepEqual(await read(),before)
  assert.equal(await slot(),raw)
  report.saves.push({before,raw,hint,bytes:Buffer.byteLength(raw),reloadAndContinueMs:performance.now()-start})
  await shot('restored-'+before.time)
  await flush()
}
try{
  await p.goto(url)
  await enter('#newCareer')
  await p.fill('#captainName','Jamie Ellis')
  await enter('#choosePatrol')
  await enter('[data-patrol=ferry]')
  await enter('#sailPatrol')
  await chart()
  await enter('#speedEdit')
  await press('Home')
  await press('Escape')
  assert.equal(await p.inputValue('#speed'),'0')
  let last=0
  const targets=smoke?[3,7]:[600,3600,7201]
  for(const target of uninterrupted?targets.slice(-1):targets){
    await monitor()
    await press('Space')
    let mark=performance.now()
    while(true){
      await sleep(smoke?1000:Math.min(30000,Math.max(1000,(target-last)*1000)))
      const state=await read(),now=performance.now()
      assert.ok(!state.paused&&state.rate===1)
      assert.equal(state.helm[1],0)
      assert.deepEqual(report.errors,[])
      report.activeMs+=now-mark
      mark=now
      const metrics=await p.evaluate(()=>window.sampleChartFrames())
      assert.ok(metrics.visible&&metrics.frames>0)
      report.samples.push({activeMs:Math.floor(report.activeMs),...state,...metrics})
      console.log(new Date().toISOString(),state.time,Math.round(report.activeMs/1000))
      await flush()
      if(!smoke)assert.ok(state.time>last,'Watch stopped advancing')
      last=state.time
      if(last>=target&&(smoke||target<7201||report.activeMs>=7200000))break
    }
    await press('Space')
    await checkpoint()
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}catch(e){
  report.errors.push(e.message)
  await shot('failure').catch(()=>{})
  throw e
}finally{
  report.finished=new Date()
  await flush()
  await browser.close()
}
