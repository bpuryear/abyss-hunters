// BUILD=dist/Abyss.html OUT=results/captain-recovery node tools/captain-recovery.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,newCaptain,loadCaptain,settleCaptain} from '../captain-save.js'
import {startCareerPatrol} from '../captain-patrol.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'

const out=process.env.OUT||'results/captain-recovery',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',stop=576
const decode=raw=>loadCaptain({getItem:k=>k===captainKey?raw:null})
function firstReturn(){
  const s=startCareerPatrol('free',false,10)
  order(s,'heading',36)
  while(!s.result&&s.time<3600){
    if(s.time===1200)order(s,'guide')
    step(s)
    respond(s)
  }
  assert.equal(s.result,'win')
  let raw=null
  const store={getItem:()=>raw,setItem:(k,v)=>{assert.equal(k,captainKey);raw=v}}
  assert.ok(settleCaptain(newCaptain('Reid','free',10),s,null,store).ok)
  assert.equal(decode(raw).career.portReport.responder,'Lark')
  return raw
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
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const press=k=>p.keyboard.press(k),enter=s=>p.locator(s+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:90})
  const read=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s),[m,s]=q('#clock').innerText.split(':').map(Number)
    return {time:m*60+s,paused:!!q('[data-act=pause].active'),rate:+q('[data-rate].active').dataset.rate,
      task:q('#patrolTaskNow').innerText,helm:['heading','speed','depth'].map(k=>+q('#'+k).value)}
  })
  async function advance(target,returning=false){
    for(let i=0;i<150;i++){
      if(returning&&await p.isVisible('#panel[open]'))return
      const state=await read()
      assert.ok(state.time<=target,'Overshot '+target+' at '+state.time)
      if(state.time===target){
        if(!state.paused)await press('Space')
        assert.ok((await read()).paused)
        return
      }
      const wanted=returning||target-state.time>=32?32:1
      for(let j=0;j<6&&(await read()).rate!==wanted;j++)await press('t')
      if((await read()).paused)await press('Space')
      await p.clock.fastForward(1000)
    }
    throw Error('Stalled at '+await p.innerText('#clock'))
  }
  async function resume(raw){
    await p.reload()
    await p.clock.fastForward(100)
    await enter('#continueCareer')
    await p.waitForSelector('#game.patrolShell #map:visible')
    assert.equal(await slot(),raw)
  }
  async function setHelm(key,value){
    await enter('#'+key+'Edit')
    await press(key==='heading'?'End':'Home')
    const delta=value-Number(await p.inputValue('#'+key))
    for(let i=0;i<Math.abs(delta);i++)await press(delta>0?'ArrowRight':'ArrowLeft')
    await press('Escape')
    assert.equal(Number(await p.inputValue('#'+key)),value)
  }
  async function checkpoint(stage,time,at){
    const before=await read()
    assert.equal(before.time,time)
    assert.ok(before.paused)
    await shot(stage)
    await press('Escape')
    await enter('[data-act=saveCaptain]')
    await p.getByText('Patrol saved',{exact:true}).waitFor()
    const raw=await slot(),{career,replay}=decode(raw)
    const s=replay.state
    assert.equal(career.mission,'recovery')
    assert.deepEqual(career.portReport,decode(port).career.portReport)
    assert.equal(s.time,time)
    assert.equal(s.goal.name,'West exit')
    assert.ok(!s.battle.guided)
    assert.equal(s.battle.career.pickup.at,at)
    run[stage]={...before,inputs:replay.inputs,speed:s.speed,pickup:s.battle.career.pickup}
    await resume(raw)
    assert.deepEqual(await read(),before)
    await shot(stage+'-resumed')
    return s
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await enter('#continueCareer')
    await enter('#reviewOrders')
    assert.match(await p.innerText('[data-patrol=replacement]'),/Pier supplies/i)
    await enter('[data-patrol=recovery]')
    run.preview=await p.innerText('#patrolBoard')
    run.chart=await p.getAttribute('.departureChart','aria-label')
    await shot('preview')
    for(const phrase of [/recorder/i,/06:18/,/300 m/,/2 kn/])assert.match(run.preview,phrase)
    assert.match(run.chart,/recorder.*West exit selected/i)
    assert.equal(await slot(),port)
    await enter('#stayPort')
    assert.match(await p.innerText('#panel'),/recorder will go silent/i)
    await enter('#keepOrdersAtPort')
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.patrol),'recovery')
    assert.equal(await slot(),port)
    await enter('#sailPatrol')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.clock.fastForward(50)
    run.launch=await read()
    await shot('chart')
    assert.equal(run.launch.time,0)
    assert.ok(run.launch.paused)
    assert.match(run.launch.task,/recorder/i)
    const {career,replay}=decode(await slot())
    assert.equal(career.seed,10)
    assert.equal(career.mission,'recovery')
    assert.equal(replay.state.goal.name,'West exit')
    assert.ok(!replay.state.battle.guided)
    const {x,y,radius,due}=replay.state.battle.career.pickup
    assert.deepEqual([x,y,radius,due],[-1600,2500,300,1080])
    await setHelm('heading',325)
    await advance(stop)
    await setHelm('speed',0)
    await advance(589)
    const near=await checkpoint('approach',589,undefined)
    assert.ok(Math.hypot(near.x-x,near.y-y)<=radius)
    assert.equal(near.speed,2.5)
    await advance(590)
    const aboard=await checkpoint('aboard',590,590)
    assert.equal(aboard.speed,2)
    assert.match(run.aboard.task,/recorder/i)
    await advance(608)
    await setHelm('heading',342)
    await setHelm('speed',9)
    await advance(1675,true)
    run.returned=await p.innerText('#panel[open]')
    await shot('return')
    assert.match(run.returned,/recorder/i)
    const settled=decode(await slot())
    assert.ok(settled.inPort)
    assert.deepEqual(settled.career.portReport,career.portReport)
    run.result=settled.career.secondReport
    assert.equal(run.result.collectedAt,590)
    assert.equal(run.result.time,1675)
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),null)
    await enter('#waitAccord')
    await enter('#waitFast')
    await p.clock.runFor(250)
    assert.ok(decode(await slot()).ended)
    await enter('#headlines')
    run.news=await p.locator('[data-story]').allInnerTexts()
    assert.equal(run.news.length,5)
    assert.match(run.news[3],/West Pier pickup closes/i)
    assert.match(run.news[4],/Sable delivers weather recorder/i)
    await shot('headlines')
    await p.locator('[data-story]').last().press('Enter')
    assert.match(await p.innerText('#campaignTimeline'),/weather recorder/i)
    await shot('timeline')
    console.log(width,run.result)
  }catch(e){
    await shot('failure')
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
