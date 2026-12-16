// BUILD=/tmp/310.html node tools/posted-closures.mjs --baseline
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain,nextCaptain,saveCaptain} from '../captain-save.js'
import {startCareerPatrol} from '../captain-patrol.js'
import {record} from '../single-check.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'/tmp/310-'+(baseline?'before':'after')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const {port}=JSON.parse(await readFile('docs/evidence/morrow-history/report.json'))
let raw=port
const storage={getItem:()=>raw,setItem:(key,value)=>{raw=value}}
const career=nextCaptain(loadCaptain(storage).career,'survey')
const s=startCareerPatrol('survey',false,8,true),inputs=[[0,'ocean207-2',0,'manual']]
function helm(key,value){
  order(s,key,value)
  record(inputs,s,key,value)
}
function advance(to){
  while(!s.result&&s.time<to){step(s);respond(s)}
}
helm('heading',22)
advance(480)
helm('speed',0)
advance(1350)
helm('selectExit')
helm('guide')
advance(2219)
assert.equal(s.battle.plan.seconds,177)
assert.ok(saveCaptain(career,s,inputs,port,storage).ok)
const decode=value=>loadCaptain({getItem:key=>key===captainKey?value:null})
assert.equal(decode(raw).replay.state.time,2219)
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[],passed:false}
async function play(width,height,scale){
  const run={width,height,scale},url='http://localhost/play'
  report.runs.push(run)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01'),press=k=>p.keyboard.press(k)
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:90})
  async function paused(time,saved){
    assert.equal(await slot(),saved)
    assert.equal(await p.innerText('#clock'),time)
    assert.ok(await p.isVisible('[data-act=pause].active'))
    return {mode:await p.textContent('#helmMode'),heading:await p.inputValue('#heading'),
      speed:await p.inputValue('#speed'),depth:await p.inputValue('#depth')}
  }
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  await p.locator('#continueCareer:visible').press('Enter')
  await p.waitForSelector('#game.patrolShell #map:visible')
  async function compare(stage,time,saved){
    const check=run[stage]={helm:await paused(time,saved),time}
    await press('q')
    await p.clock.fastForward(2000)
    assert.equal(await p.innerText('#panelTitle'),'Compare exits')
    check.review=await p.innerText('#panel[open] #passageReview')
    await shot(stage)
    assert.match(check.review,/Esc keeps paused/)
    if(stage==='before')assert.match(check.review,/Hold 177\/210 s/)
    else assert.match(check.review,/37:00 · West exit · 177 s lost/)
    if(baseline)assert.match(check.review,stage==='before'?/Possible finish 37:32/:/Possible finish 40:45/)
    if(!baseline){
      assert.match(check.review,/Morrow · 06:37–06:39 UTC · Holds reset/)
      assert.match(check.review,/Possible finish 42:29 · 06:42:29 UTC/)
      if(stage==='before')assert.match(check.review,/closes the exit in 1 s. Stay inside to restart automatically/)
    }
    assert.deepEqual(await paused(time,saved),check.helm)
    await press('Escape')
    await p.clock.fastForward(2000)
    assert.ok(!await p.isVisible('#panel[open]'))
    check.afterEscape=await paused(time,saved)
    assert.deepEqual(check.afterEscape,check.helm)
    await shot(stage+'-escape')
  }
  await compare('before','36:59',raw)
  await press('Space')
  for(let i=0;i<5;i++)await press('t')
  await p.clock.fastForward(500)
  await press('Space')
  const time=await p.innerText('#clock')
  assert.equal(time,'37:15')
  await compare('during',time,await slot())
  await press('Space')
  for(let i=0;i<40&&!await p.isVisible('#panel[open]');i++)await p.clock.fastForward(500)
  run.clock=await p.innerText('#clock')
  assert.equal(run.clock,'42:29')
  await shot('arrival')
  const settled=decode(await slot())
  run.calendar=settled.career.calendar
  run.arrival=settled.career.secondReport
  assert.equal(run.arrival.time,2549)
  assert.equal(run.calendar,'1984-06-19T06:42:29Z')
  await p.close()
}
try{
  await play(1440,900,120)
  await play(1920,1080,100)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
