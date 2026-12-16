// BUILD=dist/Abyss.html OUT=results/captain-volunteer node tools/captain-volunteer.mjs
// Both branches play in Chromium from the same browser-created 03:00 save.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'

const out=process.env.OUT||'results/captain-volunteer',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const {port}=JSON.parse(await readFile(new URL('../docs/evidence/morrow-history/report.json',import.meta.url)))
const url='http://localhost/play',button='[data-act=volunteerSurvey]'
const decode=raw=>loadCaptain({getItem:k=>k===captainKey?raw:null})
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  port,runs:[],errors:[],passed:false}

async function play(width,height,scale){
  const run={width,height,scale}
  report.runs.push(run)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:port}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.setDefaultTimeout(40000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(()=>{
    const proto=CanvasRenderingContext2D.prototype,{fillText,setTransform}=proto
    proto.setTransform=function(...args){
      if(this.canvas.id==='map')window.siteCaption=null
      return setTransform.apply(this,args)
    }
    proto.fillText=function(text,...args){
      if(this.canvas.id==='map'&&/^LINDEN/.test(text))window.siteCaption=text
      return fillText.call(this,text,...args)
    }
  })
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const press=k=>p.keyboard.press(k),enter=s=>p.locator(s+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:89})
  const read=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s),[m,s]=q('#clock').innerText.split(':').map(Number)
    return {time:m*60+s,paused:!!q('[data-act=pause].active'),rate:+q('[data-rate].active').dataset.rate,
      task:q('#patrolTaskNow').innerText,helm:['heading','speed','depth'].map(k=>+q('#'+k).value)}
  })
  async function advance(target){
    for(let i=0;i<140;i++){
      const s=await read()
      assert.ok(s.time<=target,'Overshot '+target+' at '+s.time)
      if(s.time===target){
        if(!s.paused)await press('Space')
        assert.ok((await read()).paused)
        return
      }
      const wanted=target-s.time>=32?32:1
      for(let j=0;j<6&&(await read()).rate!==wanted;j++)await press('t')
      if((await read()).paused)await press('Space')
      await p.clock.fastForward(1000)
    }
    throw Error('Stalled at '+await p.innerText('#clock'))
  }
  async function save(time){
    await press('Escape')
    await enter('[data-act=saveCaptain]')
    await p.getByText('Patrol saved',{exact:true}).waitFor()
    const raw=await slot(),{career,replay}=decode(raw)
    assert.equal(career.mission,'explore')
    assert.equal(career.seed,8)
    assert.equal(replay.state.time,time)
    assert.equal(replay.state.goal.name,'West exit')
    assert.deepEqual(career.portReport,decode(port).career.portReport)
    return raw
  }
  async function resume(raw){
    await p.reload()
    await p.clock.fastForward(100)
    await enter('#continueCareer')
    await p.waitForSelector('#game.patrolShell #map:visible')
    assert.equal(await slot(),raw)
  }
  async function orders(stage,available){
    await enter('#patrolTaskNow')
    const text=await p.innerText('#patrolDesk[data-page=Orders]')
    await shot(stage)
    assert.equal(await p.isVisible(button),available)
    return text
  }
  async function watch(stage,query){
    await press('k')
    await p.waitForSelector('#watchHistory:visible')
    await press('/')
    await p.locator('#reportSearch').fill(query)
    const rows=await p.locator('#allLog [data-time]:visible').evaluateAll(nodes=>
      nodes.map(el=>({time:Number(el.dataset.time),line:el.innerText})))
    await shot(stage)
    await press('Escape')
    await press('Escape')
    return rows
  }
  async function branch(volunteer){
    const id=volunteer?'accepted':'ignored',data=run[id]={}
    await resume(run.checkpoint)
    const before=await read()
    assert.deepEqual(before,run.request)
    data.offer=await orders(id+'-offer',true)
    assert.match(data.offer,/Start by 06:19 UTC \(16:00 left\)/)
    assert.match(data.offer,/helm and exit stay unchanged/)
    assert.ok(await p.locator(button).evaluate(el=>{
      const r=el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }))
    assert.match(data.offer,/Automatic report due by 06:20/)
    data.preview=await p.evaluate(()=>window.siteCaption)
    assert.equal(data.preview,'LINDEN · OPTIONAL')
    if(volunteer){
      assert.ok(await p.isEnabled(button))
      await enter(button)
      assert.ok(!await p.isVisible('#patrolDesk'))
    }
    if(await p.isVisible('#patrolDesk'))await press('Escape')
    data.decision=await read()
    assert.deepEqual({...data.decision,task:before.task},before)
    if(volunteer)assert.match(data.decision.task,/Linden survey/i)
    else assert.deepEqual(data.decision,before)
    await shot(id+'-decision')
    if(volunteer){
      data.save=await save(180)
      assert.notEqual(data.save,run.checkpoint)
      assert.equal(decode(data.save).replay.state.battle.career.survey.volunteeredAt,180)
      await resume(data.save)
      assert.deepEqual(await read(),data.decision)
      data.restored=await orders(id+'-restored',false)
      data.site=await p.evaluate(()=>window.siteCaption)
      assert.match(data.site,/^LINDEN · SURVEY/)
      await press('Escape')
    }
    await advance(480)
    assert.deepEqual((await read()).helm,[22,9,38])
    await enter('#speedEdit')
    await press('Home')
    await press('Escape')
    await advance(548)
    data.before=await read()
    if(volunteer)assert.match(data.before.task,/59 \/ 60 s/)
    await advance(549)
    data.result=await read()
    assert.deepEqual(data.result.helm,[22,0,38])
    assert.equal(data.result.task.includes('Weather report sent'),volunteer)
    await shot(id+'-549')
    data.weather=await watch(id+'-weather','Weather report sent')
    assert.deepEqual(data.weather.map(r=>r.time),volunteer?[549]:[])
    await advance(1500)
    data.ferry=await watch(id+'-ferry','Morrow')
    const outcome=volunteer?'Morrow sailed':'Morrow stayed'
    assert.equal(data.ferry.filter(r=>r.line.includes(outcome)&&r.time===1500).length,1)
    assert.ok(!data.ferry.some(r=>r.line.includes(volunteer?'Morrow stayed':'Morrow sailed')))
    console.log(width,id,data.result.task,outcome)
    await advance(2699)
    await press('Space')
    await p.clock.fastForward(1000)
    await p.waitForSelector('#captainReview:visible')
    data.ending=await slot()
    const {ended,career}=decode(data.ending)
    assert.ok(ended)
    assert.equal(career.ending.volunteeredAt,volunteer?180:undefined)
    assert.equal(career.ending.reportedAt,volunteer?549:undefined)
    data.review=await p.innerText('#captainReview')
    await shot(id+'-ending')
    data.credit=await p.locator('#reviewTotals').evaluate(e=>[e.dataset.assigned,e.dataset.completed,e.dataset.assisted])
    assert.deepEqual(data.credit,['0','0',volunteer?'1':'0'])
    await enter('#patrolEvent2')
    data.link={title:await p.innerText('#eventFrame h3'),second:Number(await p.getAttribute('#eventFrame','data-second'))}
    await shot(id+'-event')
    if(volunteer){
      assert.deepEqual(data.link,{title:'Weather report sent',second:86949})
      await enter('#previousEvent')
      assert.equal(await p.innerText('#eventFrame h3'),'Volunteered for the survey')
      assert.equal(await p.getAttribute('#eventFrame','data-second'),'86580')
      await shot(id+'-volunteered')
    }
    else assert.notEqual(data.link.title,'Weather report sent')
    await enter('#backToReview')
    assert.equal(await p.innerText('#captainReview'),data.review)
    assert.ok(await p.isVisible('#patrolEvent2:focus'))
    assert.equal(await slot(),data.ending)
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await enter('#continueCareer')
    await enter('#reviewOrders')
    await enter('[data-patrol=explore]')
    await shot('board')
    assert.equal(await slot(),port)
    await enter('#sailPatrol')
    await p.waitForSelector('#game.patrolShell #map:visible')
    run.launch=await slot()
    assert.deepEqual((await read()).helm,[338,9,38])
    await enter('#headingEdit')
    await press('Home')
    for(let i=0;i<22;i++)await press('ArrowRight')
    await press('Escape')
    await advance(179)
    run.early=await orders('early',false)
    await press('Escape')
    await advance(180)
    run.request=await read()
    assert.deepEqual(run.request.helm,[22,9,38])
    run.checkpoint=await save(180)
    await branch(true)
    // Rewind to the identical packet from just before the decision. No model edits.
    await p.evaluate(([k,v])=>localStorage.setItem(k,v),[captainKey,run.checkpoint])
    await branch(false)
    assert.equal(run.accepted.offer,run.ignored.offer)
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),null)
  }catch(e){
    await shot('failure')
    console.error(width,await p.innerText('#panel'),run.accepted?.ferry,run.ignored?.ferry)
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
