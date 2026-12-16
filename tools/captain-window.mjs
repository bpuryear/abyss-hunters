// Run with BUILD=<offline HTML> OUT=<directory>. Add --baseline for the old offer.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain,nextCaptain,saveCaptain} from '../captain-save.js'
import {startCareerPatrol} from '../captain-patrol.js'
import {record} from '../single-check.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'

const out=process.env.OUT||'results/captain-window',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const {port}=JSON.parse(await readFile(new URL('../docs/evidence/morrow-history/report.json',import.meta.url)))
const baseline=process.argv.includes('--baseline'),url='http://localhost/play'

// Vary the stop and restart orders. Generate both saves through the normal journal.
function checkpoint(stop,restart=false){
  let raw=port
  const store={getItem:()=>raw,setItem:(_,v)=>{raw=v}}
  const career=nextCaptain(loadCaptain(store).career,'explore')
  const s=startCareerPatrol('explore',false,8,true)
  const inputs=[[0,'ocean207-2',0,'manual']]
  function command(time,key,value){
    while(!s.result&&s.time<time){step(s);respond(s)}
    assert.equal(s.time,time)
    order(s,key,value)
    record(inputs,s,key,value)
  }
  command(0,'heading',22)
  command(stop,'speed',0)
  if(restart)command(1120,'speed',10)
  while(!s.result&&s.time<1140){step(s);respond(s)}
  assert.equal(s.time,1140)
  assert.ok(saveCaptain(career,s,inputs,port,store).ok)
  assert.deepEqual(loadCaptain(store).replay.state,s)
  return raw
}

const saves={near:checkpoint(480),far:checkpoint(0),fast:checkpoint(480,true)}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  saves,runs:[],errors:[],passed:false}

async function play(width,height,scale,location){
  const raw=saves[location],run={width,height,scale,location}
  report.runs.push(run)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+location+'-'+stage+'.jpg',quality:90})
  const read=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s)
    return {clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
      task:q('#patrolTaskNow').innerText,helm:['heading','speed','depth'].map(k=>+q('#'+k).value)}
  })
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await p.locator('#continueCareer').press('Enter')
    await p.waitForSelector('#game.patrolShell #map:visible')
    run.before=await read()
    assert.equal(run.before.clock,'19:00')
    assert.ok(run.before.paused)
    assert.deepEqual(run.before.helm,[22,location==='fast'?10:0,38])
    assert.equal(await slot(),raw)
    await shot('task')
    await p.locator('#patrolTaskNow').press('Enter')
    run.orders=await p.innerText('#patrolDesk[data-page=Orders]')
    await shot('orders')
    const button=p.locator('[data-act=volunteerSurvey]')
    run.offered=await button.isVisible()
    assert.equal(run.offered,baseline||location==='near')
    if(run.offered){
      await button.click({trial:true})
      assert.doesNotMatch(run.before.task,/Survey out of reach/i)
    }else assert.match(run.before.task,/Survey out of reach/i)
    if(!baseline)assert.match(run.orders,location==='near'?/Last start now · Finish at 06:20 UTC/:location==='fast'?/Too fast.*06:20 UTC/:/too far away.*06:20 UTC/)
    if(location==='near')await button.click()
    else await p.keyboard.press('Escape')
    await p.waitForSelector('#patrolDesk',{state:'hidden'})
    run.after=await read()
    if(location==='near'){
      assert.match(run.after.task,/Survey · 0 \/ 60 s/i)
      await shot('accepted')
    }else assert.equal(run.after.task,run.before.task)
    assert.deepEqual({...run.after,task:run.before.task},run.before)
    run.unchangedSave=await slot()===raw
    assert.ok(run.unchangedSave)
    if(location==='near'){
      await p.keyboard.press('Space')
      for(let tick=1;tick<=60;tick++){
        await p.clock.fastForward(1000)
        if(tick===59){
          run.penultimate=await read()
          assert.match(run.penultimate.task,/59 \/ 60 s/)
        }
      }
      run.result=await read()
      assert.equal(run.result.clock,'20:00')
      assert.match(run.result.task,/Weather report sent/)
      assert.deepEqual(run.result.helm,run.before.helm)
      await shot('sent')
    }
    console.log(width,location,run.before.task,run.offered)
  }catch(e){
    await shot('failure')
    throw e
  }finally{await p.close()}
}
try{
  for(const location of Object.keys(saves)){
    await play(1440,900,120,location)
    await play(1920,1080,100,location)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
