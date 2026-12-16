// BUILD=dist/Abyss.html OUT=results/captain-areas node tools/captain-areas.mjs
// Play both departures offline. Only the second starts with a saved campaign.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'

const out=process.env.OUT||'results/captain-areas',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const {port}=JSON.parse(await readFile(new URL('../docs/evidence/morrow-history/report.json',import.meta.url)))
const url='http://localhost/play',button='[data-act=volunteerSurvey]'
const decode=raw=>loadCaptain({getItem:k=>k===captainKey?raw:null})
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  port,runs:[],errors:[],passed:false}

async function play(width,height,scale,mission){
  const first=mission==='free',raw=first?null:port,seed=first?7:8
  const name=first?'Elena Shaw':decode(port).career.name
  const run={width,height,scale,mission,seed,name}
  report.runs.push(run)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},...(raw?[{name:captainKey,value:raw}]:[])]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.setDefaultTimeout(10000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const press=k=>p.keyboard.press(k),enter=s=>p.locator(s+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+mission+'-'+stage+'.jpg',quality:89})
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
  async function board(stage,choice,exit){
    const data=run[stage]=await p.evaluate(()=>{
      const q=s=>document.querySelector(s),chart=q('.departureChart')
      const gate=chart.querySelector('circle[r="3"]')
      const obscured=[...document.querySelectorAll('#patrolBoard button,#patrolMap,#patrolBrief,#returnEstimate')]
        .filter(el=>!el.closest('[hidden]')).filter(el=>{
          const r=el.getBoundingClientRect()
          return [r.top+2,r.bottom-2].some(y=>!el.contains(document.elementFromPoint(r.x+r.width/2,y)))
        }).map(el=>el.id||el.dataset.patrol)
      return {name:q('#captainDisplay').innerText,choice:q('[data-patrol][aria-pressed=true]').dataset.patrol,
        chart:chart.getAttribute('aria-label'),route:chart.querySelector('path[stroke="#ffce77"]').getAttribute('d'),
        gate:gate.parentElement.textContent.trim(),endpoint:gate.getAttribute('cx')+' '+gate.getAttribute('cy'),
        brief:q('#patrolBrief').innerText,estimate:q('#returnEstimate').innerText,
        selected:q('.chosenExit').innerText,obscured,
        overflow:['#panel','#patrolBoard','.departureLayout','#patrolBrief','#returnEstimate']
          .filter(s=>q(s).scrollWidth>q(s).clientWidth+1||q(s).scrollHeight>q(s).clientHeight+1)}
    })
    await shot(stage)
    assert.equal(await slot(),raw)
    assert.equal(data.name,name)
    assert.equal(data.choice,choice)
    assert.ok(data.selected.startsWith(exit))
    assert.match(data.chart,new RegExp(exit+' exit selected','i'))
    assert.match(data.brief,new RegExp(exit+' (exit )?selected','i'))
    assert.deepEqual(data.obscured,[])
    assert.deepEqual(data.overflow,[])
    if(choice===mission){
      assert.equal(data.gate,exit+' exit')
      assert.equal(data.route,'M270 223L'+data.endpoint)
      for(const area of ['West','Linden']){
        assert.ok(await p.isVisible('#area'+area))
        assert.equal(await p.getAttribute('#area'+area,'aria-pressed'),String((area==='West')===(exit==='West')))
      }
    }else assert.ok(!await p.isVisible('#freeArea'))
    return data
  }
  function checkpoint(packet,time){
    const {career,replay}=decode(packet)
    assert.equal(career.name,name)
    assert.equal(career.seed,seed)
    assert.equal(career.mission,mission)
    if(!first)assert.deepEqual(career.portReport,decode(port).career.portReport)
    const {state}=replay
    assert.equal(state.time,time)
    assert.equal(state.goal.name,'East exit')
    const c=state.battle.career
    assert.equal(c.mission,mission)
    assert.equal(c.linden,true)
    assert.ok(!c.survey&&!c.pickup)
    if(first)assert.equal(c.ferry.responder,time?'Sable':undefined)
    return c
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    if(first){
      await enter('#newCareer')
      await p.fill('#captainName',name)
      await enter('#choosePatrol')
    }else{
      await enter('#continueCareer')
      await enter('#reviewOrders')
    }
    const choose=choice=>enter('[data-patrol='+choice+']')
    await choose(mission)
    const west=await board('west',mission,'West')
    await p.click('#areaLinden')
    const east=await board('linden',mission,'East')
    assert.match(west.estimate,/Direct return/)
    assert.match(east.estimate,/Via Linden/)
    assert.match(east.brief,/Linden Roads.*022°/s)
    assert.notEqual(east.route,west.route)
    const other=first?'ferry':'replacement'
    await choose(other)
    await board('other',other,first?'East':'West')
    await choose(mission)
    assert.deepEqual(await board('back',mission,'East'),east)
    await enter('#sailPatrol')
    const map='#game.patrolShell #map:visible'
    await p.waitForSelector(map)
    run.launch=await slot()
    checkpoint(run.launch,0)
    run.departure=await read()
    assert.equal(run.departure.time,0)
    assert.match(run.departure.task,/Free patrol · Linden Roads/)
    assert.ok(run.departure.paused)
    assert.deepEqual(run.departure.helm,[22,9,38])
    await p.reload()
    await p.clock.fastForward(100)
    await enter('#continueCareer')
    await p.waitForSelector(map)
    run.restored=await read()
    await shot('restored')
    assert.deepEqual(run.restored,run.departure)
    assert.equal(await slot(),run.launch)
    const time=first?500:180
    await advance(time)
    run.result=await read()
    await shot('result')
    assert.deepEqual(run.result.helm,[22,9,38])
    if(first)assert.match(run.result.task,/Passengers aboard/i)
    else{
      await enter('#patrolTaskNow')
      run.orders=await p.innerText('#patrolDesk[data-page=Orders]')
      await shot('offer')
      assert.match(run.orders,/Start by 06:19 UTC/)
      assert.ok(await p.isEnabled(button))
      assert.ok(await p.locator(button).evaluate(el=>{
        const r=el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      }))
      await press('Escape')
    }
    await press('Escape')
    await enter('[data-act=saveCaptain]')
    await p.getByText('Patrol saved',{exact:true}).waitFor()
    run.saved=await slot()
    run.watch=checkpoint(run.saved,time)
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),null)
    console.log(width,mission,run.result)
  }catch(e){
    await shot('failure')
    console.error(width,mission,await p.innerText('#panel'))
    throw e
  }finally{await p.close()}
}
try{
  for(const mission of ['free','explore']){
    await play(1440,900,120,mission)
    await play(1920,1080,100,mission)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
