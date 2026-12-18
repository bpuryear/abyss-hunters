// BUILD=/tmp/event6.html OUT=/tmp/war-pause-before node tools/war-pause.mjs --baseline
// OUT=results/war-pause node tools/war-pause.mjs
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'
import {captainKey,saveWar} from '../captain-save.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/war-pause',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const report={baseline,runs:[],errors:[]}
await mkdir(out,{recursive:true})

// Heavy preparation runs from 00:12 through 00:36.
const s=startCareerPatrol('raider'),inputs=[[0,'ocean207-2',0,'manual']]
function issue(key,value){
  record(inputs,s,key,value)
  if(key==='select')s.battle.selected=value
  else assert.ok(order(s,key,value))
}
function until(t){
  while(s.time<t){step(s);respond(s)}
}
issue('survey','Sonar')
until(12)
issue('select','C05')
issue('prepare','heavy')
until(20)
const storage={value:null,getItem(){return this.value},setItem(_,v){this.value=v}}
assert.ok(saveWar({version:2,name:'Lynn',seed:7},[],s,inputs,null,storage).ok)

async function play(browser,rate,exit){
  const drill=!rate
  const run={rate,exit}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width:1920,height:1080},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:drill?[]:[{name:captainKey,value:storage.value}]}
  ]}})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=selector=>p.locator(selector+':visible').press('Enter')
  const escape=()=>p.keyboard.press('Escape')
  const sample=()=>p.evaluate(()=>({
    clock:document.querySelector('#clock').innerText,
    prep:document.querySelector('#ownWeapons small').innerText,
    rate:document.querySelector('[data-rate].active').dataset.rate,
    title:document.querySelector('#panel[open] #panelTitle')?.innerText||null,
    focus:document.activeElement.dataset.act||document.activeElement.id
  }))
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    if(drill){
      await use('#training')
      await use('[data-act=single]')
    }else{
      await use('#continueCareer')
      run.loaded=await sample()
      assert.equal(run.loaded.clock,'00:20')
      assert.equal(run.loaded.prep,'Prep 16 s')
      if(!baseline)assert.ok(await p.isVisible('#ownWeapons small'))
      if(await p.isVisible('[data-act=pause].active'))await use('[data-act=pause]')
      for(let i=0;i<2;i++)await p.clock.fastForward(1000)
      for(let speed=1;speed<rate;speed*=2)await p.keyboard.press('t')
      console.log('live',await sample())
    }
    await escape()
    run.before=await sample()
    console.log(rate,exit,run.before)
    if(!drill){
      assert.equal(run.before.clock,'00:22')
      assert.equal(run.before.prep,'Prep 14 s')
      assert.equal(run.before.rate,String(rate))
    }
    await use('#panel [data-act=settings]')
    await use('[data-section=help]')
    run.help=await p.innerText('#settings-help')
    const back=p.locator('#panel [data-act=menu],#panel [data-act=close]')
    run.label=await back.innerText()
    if(exit==='Escape')await escape()
    else await back.press('Enter')
    run.returned=await sample()
    run.hold=[]
    for(let i=0;i<5;i++){
      await p.clock.fastForward(1000)
      run.hold.push(await sample())
    }
    console.log(run.label,run.returned,run.hold.at(-1))
    if(baseline&&!drill)return
    assert.match(run.help,drill?/Save \/ Load/i:/Save patrol/i)
    if(!drill){
      assert.match(run.help,/Leave/i)
      assert.doesNotMatch(run.help,/Save \/ Load/i)
    }
    assert.equal(run.label,'Back to pause')
    for(const view of [run.returned,...run.hold])assert.deepEqual(view,{...run.before,focus:'settings'})
    if(drill)return
    if(exit==='Escape'){
      await use('[data-act=saveCaptain]')
      assert.equal(await p.innerText('#panelTitle'),'Patrol saved')
      await p.reload()
      await use('#continueCareer')
      run.restored=await sample()
      assert.equal(run.restored.clock,run.before.clock)
      assert.equal(run.restored.prep,run.before.prep)
      assert.ok(await p.isVisible('[data-act=pause].active'))
    }else{
      await use('#panel [data-act=close]')
      await p.clock.fastForward(1000)
      run.resumed=await sample()
      assert.equal(run.resumed.clock,'00:'+(22+rate))
      assert.equal(run.resumed.prep,'Prep '+(14-rate)+' s')
    }
  }finally{await p.close()}
}
const browser=await chromium.launch({args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader'],executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  for(const rate of [4,1])for(const exit of ['button','Escape'])await play(browser,rate,exit)
  await play(browser,null,'button')
  assert.deepEqual(report.errors,[])
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
