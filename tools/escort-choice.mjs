// #397. Replay the same warning with and without the order, plus an early withdrawal.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {captainKey,saveWar,loadCaptain} from '../captain-save.js'
import {record} from '../single-check.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {clock} from '../operations.js'

const baseline=process.argv.includes('--baseline')
const warningCheck=process.argv.includes('--warning'),prior=process.argv.includes('--prior-warning')
const captions=warningCheck||prior||process.argv.includes('--captions'),control=process.argv.includes('--control')
const cues={splash:'splashing',withdraw:'missed Sable',continue:'hit Sable'}
const out=process.env.OUT||'results/escort-choice',url='http://localhost/play'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=value=>createHash('sha256').update(value).digest('hex')
const report={warningCheck,prior,captions,control,sha256:hash(body),runs:[],errors:[],passed:false}
const helm=s=>[s.targetHeading,s.targetSpeed,s.targetDepth,s.battle.guided]

function fixture(choice){
  const s=startCareerPatrol('raider'),inputs=[[0,'ocean207-2',0,'manual']]
  const storage={raw:null,getItem(){return this.raw},setItem(_,v){this.raw=v}}
  function save(){
    assert.ok(saveWar({version:2,name:'Reid',seed:7},[],s,inputs,storage.raw,storage).ok)
    return storage.raw
  }
  function issue(key,value=null){
    record(inputs,s,key,value)
    if(key==='select')s.battle.selected=value
    else assert.ok(order(s,key,value),key)
  }
  function until(time){
    while(s.time<time){
      assert.ok(!s.result)
      step(s)
      respond(s)
    }
  }
  issue('survey','Sonar')
  until(12)
  issue('select','C05')
  issue('prepare','single')
  until(16)
  issue('fire')
  until(51)
  const incoming=save()
  until(52)
  assert.equal(s.battle.response.due,106)
  assert.ok(!s.battle.sweep)
  assert.ok(s.logTimes.includes(52))
  if(choice==='splash'){
    until(87)
    const before=save(),orders=helm(s),start=s.time
    until(88)
    assert.equal(s.battle.cue,'chargeSplash')
    return {incoming,before,start,orders,expected:save(),state:s}
  }
  if(choice==='early')until(60)
  else{
    until(99)
    issue('survey','Sonar')
    until(103)
    assert.deepEqual(s.battle.observation,{station:'Sonar',until:111})
  }
  const before=save(),orders=helm(s),start=s.time
  if(choice!=='continue')issue('breakOff')
  if(choice!=='early'){
    until(111)
    const card=s.battle.reports166[0]
    assert.equal(card.station,'Sonar')
    assert.equal(card.time,111)
  }
  assert.deepEqual(helm(s),orders)
  return {incoming,before,start,orders,expected:save(),state:s}
}

async function play(browser,choice,chart){
  const {incoming,before,start,orders,expected,state}=fixture(choice)
  const viewport=chart?{width:1440,height:900}:{width:1920,height:1080},scale=chart?120:captions?150:100
  const name=(chart?'chart-pointer-':'exterior-keys-')+choice
  const compressed=chart&&choice==='early'
  if(chart){
    await writeFile(out+'/'+choice+'-before.json',before+'\n')
    await writeFile(out+'/'+choice+'-after.json',expected+'\n')
  }
  const run={name,viewport,scale,orders,before:hash(before)}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale,muted:true,captions})},{name:captainKey,value:compressed?incoming:before}]}
  ]}})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const shot=phase=>p.screenshot({path:out+'/'+name+'-'+phase+'.jpg',quality:89})
  const journal=()=>p.evaluate(key=>localStorage.getItem(key),captainKey)
  const pause='[data-act=pause]',button='#crewCall [data-act=breakOff]'
  async function use(selector){
    const control=p.locator(selector+':visible')
    if(!chart)return control.press('Enter')
    const {x,y,width,height}=await control.boundingBox()
    await p.mouse.click(x+width/2,y+height/2)
  }
  let time=start
  async function advance(end){
    while(time<end){
      if(await p.isVisible(pause+'.active'))await use(pause)
      await p.clock.fastForward(1000)
      time++
    }
    if(!await p.isVisible(pause+'.active'))await use(pause)
    assert.equal(await p.innerText('#clock'),clock(end))
  }
  async function sample(phase){
    await p.clock.fastForward(100)
    const crew=await p.innerText('#crewCall')
    const owner=await p.innerText('#helm .helmIdentity')
    const box=await p.locator('#helm').boundingBox()
    run[phase]={time,crew,owner,box}
    if((warningCheck||prior)&&['warning','splash'].includes(phase)){
      const target=await p.locator(button).boundingBox()
      run[phase].target=target
      const reachable=await p.locator(button).evaluate((node,box)=>{
        const points=[.1,.5,.9]
        return points.every(x=>points.every(y=>node.contains(document.elementFromPoint(
          box.x+x*box.width,box.y+y*box.height))))
      },run.warning.target)
      run[phase].reachable=reachable
      if(warningCheck){
        assert.ok(reachable)
        assert.deepEqual(target,run.warning.target)
        assert.match(crew,time<88?/Break off stops the escort attack/:/Charges in the water.*Break off prevents damage/s)
        assert.match(crew,/Helm unchanged/)
      }
    }
    console.log(name,phase,time,crew)
    await shot(phase)
    assert.equal(await p.innerText('#clock'),clock(time))
    assert.match(owner,/^Sable · Manual$/i)
    assert.deepEqual(box,run.warning.box)
    return crew
  }
  async function checkCaption(){
    const caption=p.locator('#crewCaption')
    run.caption=await caption.innerText()
    assert.equal(run.caption,control?'':'Crew · Depth charges '+cues[choice])
    assert.equal(await caption.isVisible(),!control)
    if(control)return
    run.captionBox=await caption.boundingBox()
    assert.ok(await caption.evaluate(el=>{
      const r=el.getBoundingClientRect()
      if(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||el.scrollWidth>el.clientWidth)return false
      return Array.from(document.querySelectorAll('#helm,#crewCall button')).every(node=>{
        const b=node.getBoundingClientRect()
        if(!b.width||!b.height)return true
        return (b.bottom<=r.top||b.top>=r.bottom||b.right<=r.left||b.left>=r.right)&&
          (node.id==='helm'||node.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))
      })
    }))
  }
  async function preview(stage){
    await p.focus('#continueCareer')
    const hint=p.locator('#menuHint')
    run[stage]=await hint.innerText()
    await shot(stage)
    assert.ok(await hint.evaluate(el=>{
      const range=document.createRange()
      range.selectNodeContents(el)
      return Array.from(range.getClientRects()).every(r=>!r.width||
        r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&
        [r.left+1,r.right-1].every(x=>el.contains(document.elementFromPoint(x,(r.top+r.bottom)/2))))
    }))
    return run[stage]
  }
  try{
    const startDate=new Date('2026-01-01')
    await p.clock.install({time:startDate})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+startDate+60000))
    const hint=await preview('title')
    if(compressed||baseline)assert.doesNotMatch(hint,/Depth charges/)
    else{
      assert.ok(hint.includes('Depth charges · '+(106-start)+'s'))
      assert.match(hint,prior?/Break off ends attacks this patrol/:/Break off blocks new launches until port/)
      if(start===103)assert.match(hint,/Charges in the water[\s\S]*Sonar report in 8 s/)
      assert.doesNotMatch(hint,/hit Sable|Near miss|Drive patch/)
    }
    await use('#continueCareer')
    if(!chart)await p.keyboard.press('v')
    await p.waitForSelector(chart?'#map:visible':'#game.exterior #sea:visible')
    if(compressed){
      await p.keyboard.press('t')
      await p.keyboard.press('t')
      assert.equal(await p.getAttribute('[data-rate].active','data-rate'),'4')
      await use(pause)
      await p.clock.fastForward(1000)
      assert.equal(await p.innerText('#clock'),clock(52))
      assert.equal(await p.getAttribute('[data-rate].active','data-rate'),'1')
      assert.ok(await p.isVisible(pause+'.active'))
      run.assistedStop=52
      time=52
      await advance(start)
    }
    const warning=await sample('warning')
    assert.ok(warning.includes('Depth charges · '+(106-start)+'s'))
    assert.ok(await p.isVisible(button))
    assert.equal(await p.innerText(button),prior?'Break off · End attacks this patrol':'Break off · No launches until port')
    assert.ok(await p.locator(button).evaluate(node=>{
      const {left,top,right,bottom}=node.getBoundingClientRect()
      return left>=0&&top>=0&&right<=innerWidth&&bottom<=innerHeight&&
        node.contains(document.elementFromPoint((left+right)/2,(top+bottom)/2))
    }))
    if(choice==='splash'){
      await advance(88)
      assert.match(await sample('splash'),/Charges in the water/i)
      await checkCaption()
    }else if(choice!=='continue'){
      await use(button)
      assert.ok(!await p.isVisible(button))
      const response=await sample('ordered')
      if(choice==='early')assert.match(response,/Sable clear/i)
    }
    if(start===103){
      await advance(106)
      const result=await sample('outcome')
      if(captions)await checkCaption()
      if(choice==='continue'){
        assert.match(result,/Sable · Drive · Decide in 18s/i)
        assert.ok(await p.isVisible('#crewCall [data-act=patch]'))
      }else{
        assert.match(result,/Near miss/i)
        assert.ok(!await p.isVisible('#crewCall [data-act=patch]'))
      }
      await advance(111)
      if(!await p.isVisible('#openReports'))await use('#contactToggle')
      await use('#openReports')
      const row=p.locator('#reportRows button').first()
      run.delivery=await row.innerText()
      assert.equal(await row.locator('time').innerText(),clock(111))
      assert.equal(await row.locator('strong').innerText(),state.battle.reports166[0].name)
      assert.match(run.delivery,/Sonar · Just in/i)
      await shot('delivery')
      await use('#closeReports')
    }
    await p.keyboard.press('Escape')
    if(!await p.isVisible('[data-act=leaveCareer]'))await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await journal()
    assert.equal(saved,expected)
    run.saved=hash(saved)
    const replay=loadCaptain({getItem:()=>saved}).replay.state
    assert.deepEqual(helm(replay),orders)
    assert.deepEqual(replay,state)
    const {response,sweep}=replay.battle
    run.commitment={outcome:response.outcome,resolved:response.at,crossing:sweep?.lane??null}
    assert.equal(!!sweep,start===103)
    assert.ok(!replay.log.some((line,i)=>line.includes('inbound ·')&&replay.logTimes[i]<response.at))
    await p.reload()
    const after=await preview('result')
    if(choice==='splash')assert.match(after,/Depth charges · 18s/)
    else if(!baseline){
      assert.match(after,choice==='early'?/Sable clear/:choice==='continue'?/Depth charges hit Sable[\s\S]*Drive patch · Decide in 13 s/:/Near miss · No new damage/)
      assert.equal(after.split('Hold fire until port').length-1,choice==='continue'?0:1)
    }
    await use('#continueCareer')
    assert.equal(await p.innerText('#clock'),clock(time))
    assert.equal(await journal(),saved)
    run.restored=true
  }catch(error){
    await shot('failure')
    throw error
  }finally{await p.close()}
}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
try{
  report.browser=browser.version()
  for(const chart of [true,false])for(const choice of warningCheck||prior?['splash','early','withdraw']:captions?Object.keys(cues):['early','withdraw','continue'])await play(browser,choice,chart)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
