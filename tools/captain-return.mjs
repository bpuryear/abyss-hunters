// BUILD=dist/Abyss.html OUT=results/captain-return node tools/captain-return.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'

const out=process.env.OUT||'results/captain-return',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const viewport={width:1440,height:900},url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],passed:false}

async function play(mission){
  const ferry=mission==='ferry',next=ferry?'onward':'replacement',arrival=ferry?1267:1764
  const run={mission,next,arrival,steps:[]}
  report.runs.push(run)
  const p=await browser.newPage({viewport,offline:true})
  p.setDefaultTimeout(15000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01'),press=k=>p.keyboard.press(k),tick=ms=>p.clock.fastForward(ms)
  const enter=s=>p.locator(s+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+mission+'-'+stage+'.jpg',quality:88})
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  async function decode(){
    const raw=await slot()
    const checkpoint=loadCaptain({getItem:k=>k===captainKey?raw:null})
    assert.equal(checkpoint.career?.name,'Sam Reid')
    return checkpoint
  }
  async function state(){
    return p.evaluate(()=>{
      const q=s=>document.querySelector(s),clock=q('#clock').innerText
      const [m,s]=clock.split(':').map(Number)
      return {clock,time:m*60+s,paused:!!q('[data-act=pause].active'),rate:+q('[data-rate].active').dataset.rate,
        helm:['heading','speed','depth'].map(k=>+q('#'+k).value),task:q('#patrolTaskNow').innerText}
    })
  }
  async function chart(stage){
    await p.waitForSelector('#game.patrolShell #map:visible')
    await tick(50)
    const s=await state()
    console.log(mission,stage,s.clock,s.helm,s.task)
    run.steps.push({stage,...s})
    await shot(stage)
    assert.ok(s.paused)
    return s
  }
  async function dialog(stage){
    const text=await p.innerText('#panel[open]')
    run[stage]=text
    console.log(mission,stage,text)
    await shot(stage)
    return text
  }
  async function resume(raw){
    await p.reload()
    await tick(100)
    assert.equal(await slot(),raw)
    await enter('#continueCareer')
    assert.equal(await slot(),raw)
  }
  async function saveResume(stage,time){
    const before=await chart(stage)
    assert.equal(before.time,time)
    await press('Escape')
    await enter('[data-act=saveCaptain]')
    await p.getByText('Patrol saved',{exact:true}).waitFor()
    const saved=await decode()
    assert.equal(saved.replay.state.time,time)
    run[stage+'Inputs']=saved.replay.inputs
    await resume(saved.raw)
    assert.deepEqual(await chart(stage+'-resumed'),before)
    return saved.career
  }
  // Advance via real time controls. Stop before arrival to test a full reload at sea.
  async function advance(time,port=false){
    for(let i=0;i<100;i++){
      const s=await state()
      if(port&&await p.isVisible('#panel[open]'))return
      if(time===s.time&&!port){
        if(!s.paused)await press('Space')
        if(s.rate===32)await press('t')
        return
      }
      assert.ok(s.time<time)
      const rate=time-s.time>=32||port?32:1
      for(let j=0;j<6&&(await state()).rate!==rate;j++)await press('t')
      if((await state()).paused)await press('Space')
      await tick(1000)
    }
    assert.fail('No arrival at '+time)
  }
  async function steer(){
    await enter('#headingEdit')
    if(!ferry)await press('End')
    for(let i=+await p.inputValue('#heading');i>(ferry?22:335);i--)await press('ArrowLeft')
    await press('Escape')
    assert.deepEqual((await state()).helm,[ferry?22:335,9,38])
  }
  async function stopWest(){
    if(!ferry){
      await enter('#speedEdit')
      await press('Home')
      await press('Escape')
      assert.equal(await p.inputValue('#speed'),'0')
    }
  }
  try{
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await enter('#newCareer')
    await p.fill('#captainName','Sam Reid')
    await enter('#choosePatrol')
    await enter('[data-patrol='+mission+']')
    await enter('#sailPatrol')
    await steer()
    const checkpoint=ferry?1200:1600
    await advance(checkpoint)
    await stopWest()
    await saveResume('approach',checkpoint)
    await advance(arrival,true)
    const summary=await dialog('port')
    assert.match(summary,/HMS Sable · Patrol 1/)
    const port=await decode()
    assert.equal(port.inPort,true)
    const result=run.record=port.career.portReport
    assert.equal(result.time,arrival)
    assert.equal(result.exit,ferry?'East':'West')
    assert.equal(result.mission,mission)
    assert.equal(result.responder,ferry?'Sable':'Lark')
    assert.equal(result.at,ferry?451:900)
    await resume(port.raw)
    assert.equal(await dialog('portAgain'),summary)
    await enter('#serviceRecord')
    const service=await dialog('service')
    assert.equal(service.match(/Patrol 1 ·/g)?.length,1)
    assert.match(service,/Commander Sam Reid/)
    assert.match(service,ferry?/You brought Morrow/:/Lark took Morrow/)
    assert.doesNotMatch(service,/Patrol 2/)
    await enter('#portBack')
    assert.equal(await p.innerText('#panel[open]'),summary)
    await enter('#reviewOrders')
    assert.equal(await p.locator('[data-patrol='+(ferry?'replacement':'onward')+']:visible').count(),0)
    await enter('[data-patrol='+next+']')
    const preview=await dialog('preview')
    assert.match(preview,/19 June 1984/)
    assert.match(preview,ferry?/Island mail/:/Pier supplies/)
    assert.equal(await slot(),port.raw)
    await enter('#sailPatrol')
    const launch=await chart('second')
    assert.equal(launch.time,0)
    assert.match(launch.task,ferry?/Lark/i:/Pier/i)
    await steer()
    await advance(5)
    const career=run.secondCareer=await saveResume('second-save',5)
    assert.equal(career.mission,next)
    assert.equal(career.departure,'1984-06-19T06:00:00Z')
    assert.equal(career.calendar,'1984-06-19T06:00:05Z')
    assert.deepEqual(career.portReport,result)
    assert.equal(career.secondReport,undefined)
    await advance(checkpoint)
    await stopWest()
    await saveResume('delivery',checkpoint)
    await advance(arrival,true)
    const final=await dialog('returned')
    assert.match(final,/HMS Sable · Patrol 2/)
    assert.match(final,ferry?/Island mail delivered/:/Pier supplies delivered/)
    const settled=await decode()
    assert.equal(settled.inPort,true)
    assert.deepEqual(settled.career.portReport,result)
    run.secondReport=settled.career.secondReport
    assert.deepEqual(run.secondReport,{time:arrival,collectedAt:ferry?447:463,exit:ferry?'East':'West'})
    await resume(settled.raw)
    assert.equal(await p.innerText('#panel[open]'),final)
    await enter('#serviceRecord')
    const history=await dialog('history')
    for(const entry of ['Patrol 1','Patrol 2'])assert.equal(history.split(entry).length,2)
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),null)
  }catch(e){
    await shot('failure')
    throw e
  }finally{await p.close()}
}
try{
  for(const mission of ['ferry','free'])await play(mission)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
