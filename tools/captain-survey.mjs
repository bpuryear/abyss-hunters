// BUILD=dist/Abyss.html OUT=results/captain-survey node tools/captain-survey.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,newCaptain,loadCaptain,settleCaptain} from '../captain-save.js'
import {startCareerPatrol} from '../captain-patrol.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'

const out=process.env.OUT||'results/captain-survey',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',stop=480
const decode=raw=>loadCaptain({getItem:k=>k===captainKey?raw:null})
function firstReturn(){
  const s=startCareerPatrol('free',false,8)
  order(s,'heading',36)
  while(!s.result&&s.time<3600){
    if(s.time===1200)order(s,'guide')
    step(s)
    respond(s)
  }
  assert.equal(s.result,'win')
  let raw=null
  const store={getItem:()=>raw,setItem:(k,v)=>{assert.equal(k,captainKey);raw=v}}
  assert.ok(settleCaptain(newCaptain('Sam Reid','free',8),s,null,store).ok)
  assert.equal(decode(raw).career.portReport.responder,'none')
  return raw
}
// Predict the 59th qualifying second from a separate copy of the launch.
// Never inject this calculation into Chromium. Drive the entire survey with the live helm.
function checkpoint(raw){
  const {career,replay}=decode(raw),s=replay.state
  assert.equal(career.seed,8)
  assert.equal(career.mission,'survey')
  assert.equal(s.time,0)
  assert.equal(s.goal.name,'East exit')
  assert.equal(s.battle.career.morrowWindow,true)
  order(s,'heading',22)
  let qualifying=0
  while(!s.result&&s.time<1200){
    if(s.time===stop)order(s,'speed',0)
    step(s)
    respond(s)
    qualifying=s.speed<=4&&Math.hypot(s.x-1000,s.y-2500)<=500?qualifying+1:0
    if(qualifying===59)return s.time
  }
  throw Error('Did not reach 59 continuous seconds')
}

const port=firstReturn()
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  port,stop,runs:[],errors:[],passed:false}
async function play(width,height,scale){
  const run={width,height,scale}
  report.runs.push(run)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:port}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.setDefaultTimeout(40000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  // Capture only the ferry caption actually drawn on the public chart.
  await p.addInitScript(()=>{
    const proto=CanvasRenderingContext2D.prototype,{fillText,setTransform}=proto
    proto.setTransform=function(...args){
      if(this.canvas.id==='map')window.morrowCaption=null
      return setTransform.apply(this,args)
    }
    proto.fillText=function(text,x,y,...args){
      if(this.canvas.id==='map'&&/^MORROW\b/.test(text))window.morrowCaption={text,x,y}
      return fillText.call(this,text,x,y,...args)
    }
  })
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const press=k=>p.keyboard.press(k),enter=s=>p.locator(s+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:90})
  const read=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s),[m,s]=q('#clock').innerText.split(':').map(Number)
    return {time:m*60+s,paused:!!q('[data-act=pause].active'),rate:+q('[data-rate].active').dataset.rate,
      task:q('#patrolTaskNow').innerText,helm:['heading','speed','depth'].map(k=>+q('#'+k).value)}
  })
  async function advance(target){
    for(let i=0;i<150;i++){
      const state=await read()
      assert.ok(state.time<=target,'Overshot '+target+' at '+state.time)
      if(state.time===target){
        if(!state.paused)await press('Space')
        assert.ok((await read()).paused)
        return
      }
      const wanted=target-state.time>=32?32:1
      for(let j=0;j<6&&(await read()).rate!==wanted;j++)await press('t')
      if((await read()).paused)await press('Space')
      await p.clock.fastForward(1000)
    }
    throw Error('Stalled at '+await p.innerText('#clock'))
  }
  async function inspect(stage){
    const data=run[stage]=await read()
    assert.ok(data.paused)
    await enter('#patrolTaskNow')
    data.orders=await p.innerText('#orderDetails')
    await shot(stage)
    await press('Escape')
    console.log(width,stage,data.time,data.task)
    return data
  }
  async function save(stage){
    await press('Escape')
    await enter('[data-act=saveCaptain]')
    await p.getByText('Patrol saved',{exact:true}).waitFor()
    const raw=await slot(),{career,replay}=decode(raw)
    assert.equal(career.seed,8)
    assert.equal(career.mission,'survey')
    assert.deepEqual(career.portReport,decode(port).career.portReport)
    assert.equal(replay.state.battle.career.morrowWindow,true)
    run[stage]={raw,inputs:replay.inputs,time:replay.state.time,survey:replay.state.battle.career.survey}
    return run[stage]
  }
  async function resume(raw){
    await p.reload()
    await p.clock.fastForward(100)
    await enter('#continueCareer')
    await p.waitForSelector('#game.patrolShell #map:visible')
    assert.equal(await slot(),raw)
  }
  async function watch(stage,query='Weather report sent'){
    await press('k')
    await p.waitForSelector('#watchHistory:visible')
    await press('/')
    await p.locator('#reportSearch').fill(query)
    const rows=run[stage]=await p.locator('#allLog [data-time]:visible').evaluateAll(nodes=>
      nodes.map(el=>({time:Number(el.dataset.time),line:el.innerText})))
    await shot(stage)
    await press('Escape')
    await press('Escape')
    return rows
  }
  async function timeline(suffix=''){
    await enter('#openTimeline')
    const last=Number(await p.getAttribute('#eventSeek','max'))
    const events=[]
    for(let i=0;i<=last;i++){
      if(i)await enter('#nextEvent')
      const frame=p.locator('#eventFrame')
      const text=await frame.innerText(),second=Number(await frame.getAttribute('data-second'))
      const title=await frame.locator('h3').innerText()
      const source=(await frame.locator('.captainStamp').innerText()).split(' · ').at(-1)
      events.push({second,text,title,source,haven:await frame.getAttribute('data-haven')})
      assert.doesNotMatch(text,/cargo aboard|undelivered cargo|transfer missed|assignment incomplete/i)
      if(second===900)await shot('no-relief'+suffix)
      if(second===1200)await shot('storm'+suffix)
      if(text.includes('Weather report sent'))await shot('timeline'+suffix)
      if(second===87900)await shot('timeline-sailed'+suffix)
      if(second===88620)await shot('timeline-reserved'+suffix)
      if(second===88740)await shot('timeline-cleared'+suffix)
    }
    await enter('#backToReview')
    return events
  }
  function verifyTimeline(events,reportedAt){
    const unique=(phrase,time)=>{
      const matches=events.filter(e=>e.text.includes(phrase))
      assert.equal(matches.length,1,phrase)
      assert.equal(matches[0].second,time)
      return matches[0]
    }
    const relief=unique('No relief vessel available',900)
    assert.equal(relief.haven,'normal')
    assert.doesNotMatch(relief.text,/missed|failed|storm/i)
    assert.match(relief.text,/Passengers still waiting/i)
    assert.match(relief.text,/18 June · 06:15:00 UTC/)
    const storm=unique('Storm at North Haven',1200)
    assert.equal(storm.haven,'closed')
    assert.match(storm.text,/18 June · 06:20:00 UTC/)
    const weather=unique('Weather report sent',86400+reportedAt)
    for(const [title,second] of [['Morrow sailed',87900],['Morrow cleared West',88740]]){
      const matches=events.filter(e=>e.title===title)
      assert.equal(matches.length,1,title)
      assert.equal(matches[0].second,second)
      assert.match(matches[0].source,/^Morrow$/i)
      assert.ok(events.indexOf(matches[0])>events.indexOf(weather))
    }
    assert.equal(events.filter(e=>e.title==='West reserved for Morrow'&&e.second===88620).length,1)
    assert.equal(events.indexOf(relief)+1,events.indexOf(storm))
    assert.ok(events.indexOf(storm)<events.indexOf(weather))
    assert.equal(events.filter(e=>e.second===900).length,1)
    assert.match(events[0].text,/free patrol/i)
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await enter('#continueCareer')
    await enter('#reviewOrders')
    const choice='[data-patrol=survey]'
    await enter(choice)
    run.orders=await p.innerText('#patrolBoard')
    await shot('orders')
    for(const phrase of ['Lark unavailable from departure','Supplies at West Pier',
      'Passengers still waiting','Weather report requested'])assert.ok(run.orders.includes(phrase),phrase)
    await enter('#stayPort')
    assert.equal(await slot(),port)
    await enter('#keepOrdersAtPort')
    assert.ok(await p.isVisible(choice+'[aria-pressed=true]:focus'))
    assert.equal(await p.innerText('#patrolBoard'),run.orders)
    assert.equal(await slot(),port)
    await enter('#sailPatrol')
    await p.waitForSelector('#game.patrolShell #map:visible')
    const launch=run.launch=await slot(),near=checkpoint(launch)
    assert.deepEqual((await read()).helm,[36,9,38])
    await enter('#headingEdit')
    for(let i=36;i>22;i--)await press('ArrowLeft')
    await press('Escape')
    assert.deepEqual((await inspect('departure')).helm,[22,9,38])
    await advance(stop)
    await enter('#speedEdit')
    await press('Home')
    await press('Escape')
    assert.deepEqual((await read()).helm,[22,0,38])
    await advance(near)
    const before=await inspect('before')
    assert.equal(await slot(),launch)
    assert.ok(before.orders.includes('19 June · '+new Date((21600+near)*1000).toISOString().slice(11,19)+' UTC'))
    assert.match(before.orders,/East closed 06:30–06:35 UTC/)
    assert.match(before.orders,/Traffic resets exit holds/)
    assert.match(before.orders,/Optional 90 s exit booking before 06:12 UTC/)
    assert.match(before.task,/Survey · 59 \/ 60 s/)
    const partial=await save('partial')
    assert.equal(partial.time,near)
    assert.equal(partial.survey.seconds,59)
    assert.ok(!partial.survey.at)
    await resume(partial.raw)
    assert.deepEqual(await inspect('restored'),before)
    await advance(near+1)
    const sent=await inspect('sent')
    assert.deepEqual(sent.helm,before.helm)
    assert.match(sent.task,/Weather report sent/)
    const rows=await watch('watch')
    assert.equal(rows.length,1)
    assert.equal(rows[0].time,near+1)
    assert.ok(rows[0].line.includes('Weather report sent to Morrow. Survey complete.'))
    assert.equal(await slot(),partial.raw)
    const complete=await save('complete')
    assert.equal(complete.survey.at,near+1)
    assert.equal(complete.survey.seconds,60)
    await resume(complete.raw)
    assert.deepEqual(await inspect('final'),sent)
    await advance(near+3)
    assert.deepEqual(await watch('watchAgain'),rows)
    assert.equal(await slot(),complete.raw)
    // Cross the departure boundary from the last saved second, then replay
    // the new checkpoint to catch a second announcement on reconstruction.
    await advance(1499)
    const waiting=await inspect('waiting')
    assert.deepEqual(waiting.helm,sent.helm)
    const pending=await save('pending')
    assert.equal(pending.time,1499)
    await resume(pending.raw)
    assert.deepEqual(await inspect('waiting-restored'),waiting)
    assert.deepEqual(await watch('before-sailing','Morrow sailed'),[])
    await advance(1500)
    const sailing=await watch('sailing','Morrow sailed')
    assert.equal(sailing.length,1)
    assert.equal(sailing[0].time,1500)
    assert.match(sailing[0].line,/Morrow sailed/i)
    assert.equal(await slot(),pending.raw)
    const departure=await save('sailed')
    assert.equal(departure.time,1500)
    await resume(departure.raw)
    assert.deepEqual(await watch('sailing-restored','Morrow sailed'),sailing)
    await advance(1890)
    run.midway=await read()
    assert.deepEqual(run.midway.helm,sent.helm)
    await shot('midway')
    run.midway.caption=await p.evaluate(()=>window.morrowCaption)
    assert.match(run.midway.caption?.text??'',/^MORROW\b/)
    await advance(2220)
    await shot('west-chart')
    const reserved=await inspect('west-reserved')
    assert.match(reserved.orders,/West.*Closed · Morrow/)
    await advance(2340)
    const clear=await inspect('west-clear')
    assert.match(clear.orders,/West/)
    assert.doesNotMatch(clear.orders,/Closed · Morrow/)
    assert.deepEqual(clear.helm,sent.helm)
    assert.equal(await slot(),departure.raw)
    // Let the same boat remain at sea through the actual ceasefire.
    await advance(2699)
    await press('Space')
    await p.clock.fastForward(1000)
    await p.waitForSelector('#captainReview:visible')
    const end=decode(await slot())
    assert.ok(end.ended)
    assert.deepEqual(end.career.ending,{location:'sea',reportedAt:near+1})
    run.ending=await p.innerText('#captainReview')
    assert.match(run.ending,/06:09:09 · Sable sent Morrow the weather report/)
    assert.doesNotMatch(run.ending,/cargo|delivered|passengers home/i)
    assert.equal(await p.getAttribute('#reviewTotals','data-completed'),'1')
    assert.equal(await p.getAttribute('#reviewTotals','data-assisted'),'0')
    assert.equal(await p.getAttribute('#reviewTotals','data-assigned'),'1')
    assert.equal(await p.locator('.reviewLedger section').count(),2)
    assert.match(await p.locator('.reviewLedger section').first().innerText(),/Free patrol/)
    assert.doesNotMatch(run.ending,/transfer missed|assignment incomplete|missed assignment/i)
    await shot('ending')
    run.timeline=await timeline()
    verifyTimeline(run.timeline,near+1)
    assert.equal(await slot(),end.raw)
    await p.reload()
    await p.clock.fastForward(100)
    await enter('#continueCareer')
    assert.equal(await p.innerText('#captainReview'),run.ending)
    const restored=await timeline('-restored')
    verifyTimeline(restored,near+1)
    assert.deepEqual(restored,run.timeline)
    assert.equal(await slot(),end.raw)
    run.timelineRestored=true
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),null)
  }catch(e){
    await shot('failure')
    console.error(await p.innerText('#panel'),run.watch)
    throw e
  }finally{await p.close()}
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
