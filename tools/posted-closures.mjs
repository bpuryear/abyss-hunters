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
const previous=process.argv.includes('--previous')
const out=process.env.OUT||(baseline?'/tmp/310-before':previous?'/tmp/bulletin-before':'/tmp/bulletin-after')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const {port}=JSON.parse(await readFile('docs/evidence/morrow-history/report.json'))
const decode=value=>loadCaptain({getItem:key=>key===captainKey?value:null})
function checkpoint(wait){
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
  advance(wait)
  helm('selectExit')
  helm('guide')
  const time=wait===1350?2219:2399
  advance(time)
  if(wait===1350)assert.equal(s.battle.plan.seconds,177)
  assert.ok(saveCaptain(career,s,inputs,port,storage).ok)
  assert.equal(decode(raw).replay.state.time,time)
  return raw
}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,previous,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[],passed:false}
async function play(width,height,scale,wait,raw){
  const restart=wait===1350,late=wait===1850
  const finish=late?'45:25':'44:37'
  const run={width,height,scale,wait},url='http://localhost/play'
  report.runs.push(run)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01'),press=k=>p.keyboard.press(k)
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+(restart?'':wait+'-')+stage+'.jpg',quality:90})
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
    check.hint=await p.innerText('#hintText')
    await shot(stage)
    assert.match(check.review,(baseline||previous)?/Esc keeps paused/:/All choices stay paused · Esc keeps (East|West) exit/)
    if(!baseline&&!previous)assert.doesNotMatch(check.review,/1440:00/)
    if(restart){
      if(stage==='before')assert.match(check.review,/Hold 177\/210 s/)
      else assert.match(check.review,/37:00 · West exit · 177 s lost/)
      if(baseline)assert.match(check.review,stage==='before'?/Possible finish 37:32/:/Possible finish 40:45/)
      else{
        assert.match(check.review,/Morrow · 06:37–06:39 UTC · Holds reset/)
        if(!previous)assert.match(check.review,/No entry on current orders\./)
        assert.match(check.review,previous?/Possible finish 42:29 · 06:42:29 UTC/:/Estimated finish 06:42:29 UTC/)
        if(stage==='before')assert.match(check.review,/closes the exit in 1 s. Stay inside to restart automatically/)
      }
    }else if(stage==='before'){
      assert.doesNotMatch(check.hint,/statement|ceasefire/i)
      assert.doesNotMatch(check.review,/statement|ceasefire|06:45 UTC/i)
      if(previous){
        assert.match(check.review,/Limit 1440:00/)
        assert.ok(check.review.includes('Possible finish '+finish))
      }else{
        assert.match(check.review,/Elapsed 39:59 · Current conditions/)
        assert.ok(check.review.includes('Estimated finish 06:'+finish+' UTC'))
      }
    }else{
      assert.match(check.hint,/Until statement/)
      assert.match(check.review,/statement expected 06:45 UTC/)
      assert.doesNotMatch(check.review,/ceasefire|1440:00/i)
      assert.match(check.review,late?/at least 26 s late/:/22 s spare/)
    }
    assert.deepEqual(await paused(time,saved),check.helm)
    await press('Escape')
    await p.clock.fastForward(2000)
    assert.ok(!await p.isVisible('#panel[open]'))
    check.afterEscape=await paused(time,saved)
    assert.deepEqual(check.afterEscape,check.helm)
    await shot(stage+'-escape')
  }
  await compare('before',restart?'36:59':'39:59',raw)
  await press('Space')
  const boosts=restart?5:1
  for(let i=0;i<boosts;i++)await press('t')
  await p.clock.fastForward(500)
  await press('Space')
  await compare(restart?'during':'after',restart?'37:15':'40:00',await slot())
  await press('Space')
  for(let i=boosts;i<5;i++)await press('t')
  for(let i=0;i<40&&!await p.isVisible('#panel[open]');i++)await p.clock.fastForward(500)
  run.clock=await p.innerText('#clock')
  assert.equal(run.clock,restart?'42:29':late?'45:00':finish)
  await shot('arrival')
  const settled=decode(await slot())
  run.calendar=settled.career.calendar
  run.arrival=settled.career.secondReport
  if(late){
    assert.equal(run.arrival,undefined)
    run.ending=settled.career.ending
    assert.ok(run.ending)
  }else assert.equal(run.arrival.time,restart?2549:2677)
  assert.equal(run.calendar,'1984-06-19T06:'+run.clock+'Z')
  await p.close()
}
try{
  for(const wait of baseline?[1350]:[1850,1800,1350]){
    const raw=checkpoint(wait)
    await play(1440,900,120,wait,raw)
    await play(1920,1080,100,wait,raw)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
