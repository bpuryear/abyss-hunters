// BUILD=dist/Abyss.html OUT=results/captain-first node tools/captain-first.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {loadCaptain,captainKey} from '../captain-save.js'

const out=process.env.OUT||'results/captain-first',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',standalone='abyss.single.1'
const bergen='[95,28,532,[[0,"ocean199-2",0,"manual"]],63935589]'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[],passed:false}

async function play(width,height,scale,mission){
  const id=width+'-'+mission,name=mission==='ferry'?'Jane Harper':'Alex Morgan'
  const run={id,width,height,scale,mission,name,previews:{}}
  report.runs.push(run)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:standalone,value:bergen},{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01'),tick=ms=>p.clock.fastForward(ms),press=k=>p.keyboard.press(k)
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:88})
  const use=async selector=>{
    const button=p.locator(selector+':visible')
    if(width===1440)await button.press('Enter')
    else await button.click()
  }
  async function slots(){
    const [manual,backup,career]=await p.evaluate(keys=>keys.map(k=>localStorage.getItem(k)),
      [standalone,standalone+'.backup',captainKey])
    assert.equal(manual,bergen)
    assert.equal(backup,null)
    return career
  }
  async function identity(stage,selector){
    const text=run[stage]=await p.innerText(selector)
    for(const label of ['Commander '+name,'HMS Sable','18 June 1984','06:00:05 UTC',
      mission==='ferry'?'Ferry request':'Free patrol'])assert.ok(text.includes(label),text)
  }
  async function orders(stage){
    await p.waitForSelector('#game.patrolShell #map:visible')
    await tick(100)
    await use('#patrolTaskNow')
    await p.waitForSelector('#patrolDesk[data-page=Orders]:visible')
    const s=run[stage]=await p.evaluate(()=>{
      const q=s=>document.querySelector(s)
      return {clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
        task:q('#patrolTaskNow').innerText,orders:q('#orderDetails').innerText,
        helm:['heading','speed','depth'].map(k=>+q('#'+k).value),rate:q('[data-act=rate]').innerText}
    })
    console.log(id,stage,s.clock,s.task,s.helm,s.orders)
    await shot(stage)
    assert.equal(s.clock,stage==='departure'?'00:00':'00:05')
    assert.ok(s.paused)
    assert.match(s.task,mission==='ferry'?/Morrow/i:/Free patrol/i)
    assert.equal(s.rate,'1×')
    await press('Escape')
    return s
  }
  try{
    await p.clock.install({time:now})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+now+60000))
    assert.equal(await slots(),null)
    await use('#newCareer')
    run.appointment=await p.innerText('#captainForm')
    for(const label of ['Royal Navy','Commander','HMS Sable','Faslane','18 June 1984','06:00 UTC'])
      assert.ok(run.appointment.includes(label),label)
    await p.fill('#captainName',name)
    await shot('name')
    await use('#choosePatrol')
    assert.equal(await p.innerText('#captainDisplay'),name)
    // Choose each option in turn, finishing on the one to sail.
    for(const choice of mission==='ferry'?['free','ferry']:['ferry','free']){
      await use('[data-patrol='+choice+']')
      assert.equal(await p.locator('[data-patrol][aria-pressed=true]').getAttribute('data-patrol'),choice)
      const brief=await p.innerText('#patrolBrief'),sail=await p.innerText('#sailPatrol')
      run.previews[choice]={brief,sail}
      await shot('preview-'+choice)
      assert.match(brief,choice==='ferry'?/06:15 UTC/:/No deadline/i)
      assert.match(sail,choice==='ferry'?/ferry/i:/free patrol/i)
      assert.equal(await slots(),null,'previews must not start a career')
    }
    await use('#sailPatrol')
    const departure=await orders('departure')
    await p.locator('#speedEdit').press('Enter')
    await press('ArrowRight')
    await press('Escape')
    await press('Space')
    for(let i=0;i<5;i++)await tick(1000)
    await press('Space')
    const before=await orders('before')
    assert.deepEqual(before.helm,[departure.helm[0],departure.helm[1]+1,departure.helm[2]])
    await press('Escape')
    const saveButton='#panel [data-act=saveCaptain]'
    assert.equal(await p.innerText(saveButton),'Save patrol')
    await use(saveButton)
    await tick(100)
    await shot('saved')
    await identity('receipt','#panel')
    const raw=await slots()
    const {career,replay}=loadCaptain({getItem:k=>k===captainKey?raw:null})
    assert.ok(career&&replay,'saved career must replay')
    run.career=career
    run.inputs=replay.inputs
    assert.equal(replay.state.time,5)
    assert.equal(replay.state.battle.career.mission,mission)
    assert.equal(replay.state.battle.wake.automatic,true)
    assert.deepEqual(replay.inputs.at(-1),[0,'speed',before.helm[1]])
    for(const [k,v] of Object.entries({name,mission,boat:'HMS Sable',rank:'Commander',service:'Royal Navy',
      port:'Faslane',departure:'1984-06-18T06:00:00Z',calendar:'1984-06-18T06:00:05Z',
      events:['ferry-request','relief-sailing','north-haven-forecast']}))assert.deepEqual(career[k],v,k)
    await p.reload()
    await tick(100)
    await p.locator('#continueCareer').focus()
    await shot('continue')
    await identity('title','#home .menuBrief')
    assert.equal(await slots(),raw)
    await use('#continueCareer')
    const restored=await orders('restored')
    assert.deepEqual(restored,before)
    await press('Escape')
    await identity('resumedCaptain','#panel')
    await shot('identity')
    assert.equal(await slots(),raw)
    run.unchanged=true
  }catch(e){
    await shot('failure')
    throw e
  }finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,100]]){
    for(const mission of ['ferry','free'])await play(...size,mission)
    const [a,b]=report.runs.slice(-2)
    assert.notEqual(a.departure.task,b.departure.task)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
