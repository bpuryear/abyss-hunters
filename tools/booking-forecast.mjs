// npm run build && npm run offline && node tools/booking-forecast.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain,nextCaptain,saveCaptain} from '../captain-save.js'
import {prepareDeparture} from '../captain-flow.js'
import {record} from '../single-check.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'

const baseline=process.argv.includes('--baseline')
const choices=process.argv.includes('--choice')
const guided=process.argv.includes('--guided')
const divert=process.argv.includes('--divert')
const cutoff=process.argv.includes('--cutoff')
const out=process.env.OUT||'/tmp/booking-play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const {slots,startSlot}=JSON.parse(await readFile('docs/evidence/recorder-recovery/reid.json'))
const decode=value=>loadCaptain({getItem:key=>key===captainKey?value:null})
const hash=value=>createHash('sha256').update(value).digest('hex')
function checkpoint(port,time=510,booked=false){
  let raw=port
  const storage={getItem:()=>raw,setItem:(key,value)=>{raw=value}}
  const career=nextCaptain(decode(port).career,'replacement')
  assert.equal(career.seed,10)
  const {state:s,inputs}=prepareDeparture(career,true)
  assert.equal(s.targetHeading,334)
  while(!s.result&&s.time<510){step(s);respond(s)}
  for(const [key,value] of [['selectExit'],['guide'],['speed',9]]){
    order(s,key,value)
    record(inputs,s,key,value)
  }
  while(!s.result&&s.time<time){
    if(booked&&s.time===565){
      assert.ok(order(s,'bookExit'))
      record(inputs,s,'bookExit')
    }
    step(s)
    respond(s)
  }
  assert.ok(saveCaptain(career,s,inputs,port,storage).ok)
  assert.equal(decode(raw).replay.state.time,time)
  return raw
}
const initial=checkpoint(slots[startSlot])
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,divert,cutoff,choices,guided,browser:browser.version(),sha256:hash(body),checkpoint:hash(initial),runs:[],errors:[],passed:false}
async function measureEast(page){
  const east=page.locator('#passageReview section').first()
  const text=await east.innerText()
  assert.match(text,/East exit/)
  assert.match(text,/North Haven · 06:30–06:35 UTC/)
  assert.match(text,/Estimated finish 06:38:29 UTC/)
  assert.match(text,/If booked 06:28:15 UTC · 10 min 14 s earlier/)
  const positions=await east.evaluate(section=>{
    const track=section.querySelector('.holdTrack')
    const bounds=track.getBoundingClientRect()
    const range=element=>{
      const {left,right,width}=element.getBoundingClientRect()
      return {left:left-bounds.left,right:right-bounds.left,width}
    }
    // North Haven lasts five minutes, longer than the earlier traffic.
    const [closure]=Array.from(track.querySelectorAll('i'),range).sort((a,b)=>b.width-a.width)
    const booked=track.querySelector('.bookedPin')
    const visible=element=>{
      const {left,right,top,bottom}=element.getBoundingClientRect()
      return [top+1,bottom-1].every(y=>element.contains(document.elementFromPoint((left+right)/2,y)))
    }
    const line=Array.from(section.querySelectorAll('p')).find(p=>p.innerText.includes('If booked'))
    const buttons=section.closest('#passageReview').querySelectorAll('footer button')
    return {track:bounds.width,closure,unbooked:range(track.querySelector('b:not(.bookedPin)')),
      booked:booked?range(booked):null,lineVisible:visible(line),buttonsVisible:Array.from(buttons,visible)}
  })
  assert.ok(positions.lineVisible)
  assert.deepEqual(positions.buttonsVisible,[true,true,true])
  if(baseline&&!guided)assert.equal(positions.booked,null)
  else{
    assert.match(text,/ETA 06:26:46 UTC/)
    assert.match(text,/Traffic 06:14:19–06:16:05 UTC/)
    const {closure,booked,unbooked}=positions
    assert.ok(closure.width>30)
    assert.ok(booked?.width>0&&booked.right<closure.left)
    assert.ok(unbooked.width>0&&unbooked.left>closure.right)
  }
  return positions
}
// Keep the last chart paint, including its paths under the modal backdrop.
function observeChart(canvas){
  const c=canvas.getContext('2d')
  let start,end
  for(const method of ['setTransform','moveTo','lineTo','stroke']){
    const draw=c[method].bind(c)
    c[method]=(...args)=>{
      if(method==='setTransform')canvas.tracks={}
      if(method==='moveTo'){start=args;end=null}
      if(method==='lineTo')end=args
      if(method==='stroke'&&end&&['#77e6ff','#b8eeed'].includes(c.strokeStyle))
        canvas.tracks[c.strokeStyle]={start,end,dash:c.getLineDash()}
      return draw(...args)
    }
  }
}
async function checkChart(page,preview){
  const hint=page.locator('#hintText')
  const text=await hint.innerText()
  const tracks=await page.locator('#map').evaluate(canvas=>canvas.tracks)
  const auto=tracks['#77e6ff']
  if(!preview){
    assert.equal(auto,undefined)
    assert.doesNotMatch(text,/Dashed West Auto/)
    return
  }
  assert.ok(await hint.isVisible())
  assert.match(text,/Gold manual/)
  assert.match(text,/Dashed West Auto/)
  assert.match(text,/Dotted current/i)
  const current=tracks['#b8eeed']
  assert.deepEqual(current?.dash,[1,5])
  assert.deepEqual(auto?.dash,[9,5])
  assert.deepEqual(auto.start,current.start)
  assert.ok(auto.end[0]<auto.start[0]&&auto.end[1]<auto.start[1],'West Auto heads northwest from Sable')
  return {text,auto,current}
}
async function visibleLine(line,text){
  assert.equal(await line.count(),1,text)
  assert.ok((await line.innerText()).includes(text),text)
  // Test the ends of each rendered line before scrolling or moving focus.
  assert.ok(await line.evaluate(p=>{
    const range=document.createRange()
    range.selectNodeContents(p)
    const rects=Array.from(range.getClientRects())
    return rects.length&&rects.every(({left,right,top,bottom})=>
      [left+1,right-1].every(x=>p.contains(document.elementFromPoint(x,(top+bottom)/2))))
  }),text)
}
async function checkGuided(page){
  const review=page.locator('#passageReview')
  const east=review.locator('section').first(),west=review.locator('section').last()
  assert.match(await west.innerText(),/No entry if switched without steering/)
  if(baseline){
    assert.doesNotMatch(await review.innerText(),/06:27:07|06:28:25|194 s lost/)
    return
  }
  const cue='Select West, then Q for Auto or booking.'
  await visibleLine(review.locator('p').filter({hasText:cue}),cue)
  for(const [section,text] of [[east,'194 s lost'],[west,'Auto 9 kn · Est. finish 06:27:07 UTC'],
    [west,'If West booked · 90 s · 06:28:25 UTC'],[west,'Book East → West · 210 s · 06:30:25 UTC']]){
    const line=section.locator('p').filter({hasText:text})
    await visibleLine(line,text)
  }
}
async function checkCutoff(page,review,time,booked){
  const panel=page.locator('#passageReview')
  const offer=panel.locator('[data-act=bookExit]')
  assert.doesNotMatch(review,/ceasefire|statement|06:45 UTC/i)
  if(time===565){
    assert.ok(await offer.isVisible()&&await offer.isEnabled())
    assert.match(review,/Book East exit · 90 s/)
    assert.match(review,/If booked/)
    assert.doesNotMatch(review,/Booking closed|Fjord arrived|09:26/)
    return
  }
  assert.equal(await offer.count(),0)
  assert.doesNotMatch(review,/If booked|Book before/)
  if(booked){
    assert.match(review,/East exit booked at 06:09:25 UTC\. Both holds fixed/)
    assert.match(await panel.locator('section').last().innerText(),/Hold 210 s\s+West exit/i)
  }
  if(time===566&&!booked)assert.match(review,/Booking closed · Fjord arrived 06:09:26 UTC/)
  else assert.doesNotMatch(review,/Booking closed/)
}
async function play(width,height,scale,choice,time=510,raw=initial){
  const run={width,height,scale,choice},url='http://localhost/play'
  report.runs.push(run)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01'),press=k=>p.keyboard.press(k)
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:90})
  async function paused(){
    assert.equal(await p.innerText('#clock'),new Date(time*1000).toISOString().slice(14,19))
    assert.ok(await p.isVisible('[data-act=pause].active'))
    return helm()
  }
  async function helm(){
    return {mode:await p.textContent('#helmMode'),heading:await p.inputValue('#heading'),
      speed:await p.inputValue('#speed'),depth:await p.inputValue('#depth')}
  }
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  async function restore(){
    await p.locator('#continueCareer:visible').press('Enter')
    await p.waitForSelector('#game.patrolShell #map:visible')
  }
  async function compare(){
    await press('q')
    await p.clock.fastForward(2000)
    assert.equal(await p.innerText('#panelTitle'),'Compare exits')
    const review=await p.innerText('#panel[open] #passageReview')
    if(divert)assert.doesNotMatch(review,/ceasefire|statement|06:45 UTC|09:26/i)
    return review
  }
  async function sail(expected){
    run.saved=hash(await slot())
    await press('Space')
    for(let i=0;i<5;i++)await press('t')
    assert.equal(await p.innerText('#top [data-act=rate]'),'32×')
    for(let i=0;i<120&&!await p.isVisible('#panel[open]');i++)await p.clock.fastForward(guided?1000:500)
    run.clock=await p.innerText('#clock')
    await shot(choice+'-arrival')
    const settled=decode(await slot())
    run.calendar=settled.career.calendar
    run.arrival=settled.career.secondReport
    assert.equal(run.clock,new Date(expected*1000).toISOString().slice(14,19))
    assert.equal(run.arrival.time,expected)
    assert.equal(run.calendar,'1984-06-19T06:'+run.clock+'Z')
    await p.close()
  }
  await restore()
  run.before=await paused()
  assert.equal(await slot(),raw)
  if(choices){
    run.time=time
    run.checkpoint=hash(raw)
    const escape=choice==='seek-escape',seek=choice.startsWith('seek')
    const book=choice==='seek-book',keep=escape||book
    const rate=keep?32:choice==='paused'?0:seek?1:4
    const clock=()=>p.innerText('#clock')
    const speed=()=>p.innerText('#top [data-act=rate]')
    const seeking=()=>p.locator('[data-act=nextEvent]').evaluate(el=>el.classList.contains('active'))
    assert.equal(run.before.mode,'Sable · Auto · East exit')
    if(seek)await press('n')
    else if(rate)for(const key of ['Space','t','t'])await press(key)
    run.entryRate=await speed()
    assert.equal(run.entryRate,(seek?32:rate||1)+'×')
    assert.equal(await seeking(),seek)
    run.review=await compare()
    if(book)assert.match(run.review,/Book East exit · 90 s/)
    else await checkCutoff(p,run.review,time,false)
    run.footer=await p.innerText('#passageReview footer small')
    assert.equal(await clock(),book?'08:30':'09:26')
    assert.deepEqual(await helm(),run.before)
    assert.equal(await slot(),raw)
    await shot(choice+'-dialog')
    if(escape)await press('Escape')
    else if(book)await p.locator('#passageReview [data-act=bookExit]').press('Enter')
    else await p.locator('#passageReview [data-act=confirmPassage]').press('Enter')
    assert.ok(!await p.isVisible('#panel[open]'))
    run.after=await helm()
    assert.deepEqual(run.after,{...run.before,mode:keep?run.before.mode:'Sable · Manual helm'})
    run.rate=await speed()
    assert.equal(run.rate,(rate||1)+'×')
    assert.equal(await seeking(),keep)
    assert.equal(await p.isVisible('[data-act=pause].active'),!rate)
    await p.clock.fastForward(1000)
    run.clock=await clock()
    await shot(choice+'-after')
    assert.equal(run.clock,new Date((time+rate)*1000).toISOString().slice(14,19))
    run.saved=hash(await slot())
    assert.equal(run.saved,run.checkpoint)
    await press('Escape')
    await p.locator('#panel [data-act=saveCaptain]').press('Enter')
    assert.equal(await p.innerText('#panelTitle'),'Patrol saved')
    const saved=decode(await slot()).replay.state
    run.exit=saved.goal.name
    assert.equal(run.exit,keep?'East exit':'West exit')
    assert.equal(saved.time,time+rate)
    assert.equal(saved.battle.guided,keep)
    if(book)assert.equal(saved.battle.exitBooking.time,time)
    if(!baseline)assert.equal(run.footer,seek?`Select West exit resumes 1×\n${book?'Keep, Book':'Keep'} or Esc resumes Next event at 32×`:
      'All choices '+(rate?'resume 4×':'stay paused')+' · Esc keeps East exit')
    return p.close()
  }
  if(guided&&!baseline)await p.locator('#map').evaluate(observeChart)
  run.review=await compare()
  if(cutoff){
    run.time=time
    run.checkpoint=hash(raw)
    for(const stage of ['first','reopened','reloaded']){
      if(stage==='reloaded'){
        await p.reload()
        await restore()
      }
      if(stage!=='first')assert.equal(await compare(),run.review)
      await checkCutoff(p,run.review,time,choice==='booked')
      assert.deepEqual(await paused(),run.before)
      assert.equal(await slot(),raw)
      if(stage!=='reopened')await shot(time+'-'+choice+'-'+stage)
      await press('Escape')
      await p.clock.fastForward(2000)
      assert.ok(!await p.isVisible('#panel[open]'))
      run[stage]=await paused()
      assert.deepEqual(run[stage],run.before)
      assert.equal(await slot(),raw)
    }
    run.saved=hash(await slot())
    return p.close()
  }
  if(divert){
    const manual=choice==='manual'
    const panel=p.locator('#passageReview')
    const action=async name=>{
      await panel.locator('[data-act='+name+']').press('Enter')
      await p.clock.fastForward(2000)
      assert.ok(!await p.isVisible('#panel[open]'))
      assert.equal(await slot(),raw)
      return paused()
    }
    const booking={time,lane:manual?'alternate':'main'}
    const saveAndRestore=async (exit,orders)=>{
      assert.equal(await slot(),raw)
      await press('Escape')
      await p.locator('#panel [data-act=saveCaptain]').press('Enter')
      assert.equal(await p.innerText('#panelTitle'),'Patrol saved')
      raw=await slot()
      const {battle,goal}=decode(raw).replay.state
      assert.deepEqual(battle.exitBooking,booking)
      assert.equal(goal.name,exit+' exit')
      assert.equal(battle.guided,!manual)
      assert.deepEqual([battle.traffic.main.hold,battle.traffic.alternate.hold],manual?[210,90]:[90,210])
      await p.reload()
      await restore()
      assert.equal(await slot(),raw)
      assert.deepEqual(await paused(),orders)
      return hash(raw)
    }
    assert.equal(run.before.mode,'Sable · Auto · East exit')
    assert.equal(run.before.speed,'9')
    const manualOrders={...run.before,mode:'Sable · Manual helm'}
    if(!baseline)await checkGuided(p)
    if(manual){
      assert.deepEqual(await action('confirmPassage'),manualOrders)
      run.manualReview=await compare()
      assert.doesNotMatch(run.manualReview,/Book East → West/)
    }
    const exit=manual?'West':'East'
    const terms=baseline?'Both waits become fixed. Arrival may vary.':
      'Booking fixes both waits. '+(manual?'Helm stays manual.':'Auto stays on.')+' You can switch, but only book once.'
    await visibleLine(panel.locator('#bookingTerms span').filter({hasText:terms}),terms)
    await visibleLine(panel.locator('[data-act=bookExit]'),'Book '+exit+' exit · 90 s')
    await shot('offer-'+exit)
    run.after=await action('bookExit')
    assert.deepEqual(run.after,manual?manualOrders:run.before)
    run.booked=await saveAndRestore(exit,run.after)
    if(manual)return p.close()
    const receipt=async ()=>{
      const view=await compare()
      assert.equal(await panel.locator('[data-act=bookExit]').count(),0)
      assert.match(view,/East exit booked at 06:08:30 UTC\. Both holds fixed/)
      assert.doesNotMatch(view,/Book East → West/)
      assert.match(view,/Hold 210 s\s+West exit/i)
      return view
    }
    run.receipt=await receipt()
    if(!baseline)assert.match(run.receipt,/Auto 9 kn · Est. finish 06:30:25 UTC/)
    await shot('receipt')
    run.manual=await action('confirmPassage')
    assert.deepEqual(run.manual,manualOrders)
    run.manualReview=await receipt()
    await shot('manual')
    await visibleLine(panel.locator('[data-act=guideReturn]'),'Auto to West exit · 9 kn')
    run.west=await action('guideReturn')
    assert.equal(run.west.mode,'Sable · Auto · West exit')
    assert.equal(run.west.speed,'9')
    run.diverted=await saveAndRestore('West',run.west)
    run.westReview=await receipt()
    await shot('west')
    assert.match(run.westReview,/Estimated finish 06:30:25 UTC/)
    assert.deepEqual(await action('close'),run.west)
    return sail(1825)
  }
  if(choice==='keep')await shot('compare')
  run.east=await measureEast(p)
  assert.deepEqual(await paused(),run.before)
  assert.equal(await slot(),raw)
  if(guided){
    assert.equal(run.before.mode,'Sable · Auto · East exit')
    assert.equal(run.before.speed,'9')
    await checkGuided(p)
    assert.doesNotMatch(run.review,/ceasefire|statement|06:45 UTC|09:26/i)
    if(!baseline){
      run.chart=await checkChart(p,true)
      assert.equal(await p.innerText('#passageReview [data-act=confirmPassage]'),'Select West\nManual helm')
      await press('Escape')
      await p.clock.fastForward(2000)
      assert.ok(!await p.isVisible('#panel[open]'))
      await checkChart(p,false)
      assert.deepEqual(await paused(),run.before)
      assert.equal(await slot(),raw)
      if(choice==='keep')await shot('escape')
      assert.equal(await compare(),run.review)
      assert.deepEqual(await checkChart(p,true),run.chart)
      assert.deepEqual(await paused(),run.before)
      assert.equal(await slot(),raw)
    }
    await p.locator('#passageReview [data-act=confirmPassage]').press('Enter')
    await p.clock.fastForward(2000)
    if(!baseline)await checkChart(p,false)
    run.manual=await paused()
    assert.deepEqual(run.manual,{...run.before,mode:'Sable · Manual helm'})
    assert.equal(await slot(),raw)
    if(choice==='keep')await shot('manual')
    run.manualReview=await compare()
    if(!baseline)await checkChart(p,false)
    assert.deepEqual(await paused(),run.manual)
    assert.equal(await slot(),raw)
    if(choice==='keep')await shot('manual-review')
    const guide=p.locator('#passageReview [data-act=guideReturn]')
    if(baseline){
      assert.equal(await guide.count(),0)
      return p.close()
    }
    assert.equal(await guide.count(),1)
    assert.equal(await guide.innerText(),'Auto to West exit · 9 kn')
    assert.ok(await guide.isVisible()&&await guide.isEnabled())
    await guide.press('Enter')
    await p.clock.fastForward(2000)
    run.west=await paused()
    assert.equal(run.west.mode,'Sable · Auto · West exit')
    assert.equal(run.west.speed,'9')
    run.westReview=await compare()
    if(choice==='keep')await shot('west')
    assert.deepEqual(await paused(),run.west)
    assert.equal(await slot(),raw)
    assert.match(run.westReview,/Book West exit · 90 s/)
    assert.match(run.westReview,/Estimated finish 06:27:07 UTC/)
    assert.match(run.westReview,/If booked 06:28:25 UTC/)
  }
  if(choice==='keep'&&guided)await p.locator('#passageReview [data-act=close]').press('Enter')
  else if(choice==='keep')await press('Escape')
  else await p.locator('#panel [data-act=bookExit]').press('Enter')
  await p.clock.fastForward(2000)
  assert.ok(!await p.isVisible('#panel[open]'))
  run.after=await paused()
  assert.deepEqual(run.after,run.west??run.before)
  assert.equal(await slot(),raw)
  await shot(choice)
  if(choice==='book'){
    await press('Escape')
    await p.locator('#panel [data-act=saveCaptain]').press('Enter')
    assert.equal(await p.innerText('#panelTitle'),'Patrol saved')
    const saved=await slot()
    run.booking=decode(saved).replay.state.battle.exitBooking
    assert.equal(run.booking.time,510)
    if(guided)assert.equal(run.booking.lane,'alternate')
    await p.reload()
    await restore()
    assert.equal(await slot(),saved)
    run.reloaded=await paused()
    assert.deepEqual(run.reloaded,run.after)
    await shot('reloaded')
  }
  return sail(guided?(choice==='keep'?1627:1705):(choice==='keep'?2309:1695))
}
try{
  const cases=divert?[['divert'],['manual']]:
    guided?(baseline?[['keep']]:[['keep'],['book']]):choices?[['seek-book',510],['seek',566],['seek-escape',566],['live',566],['paused',566]]:
    cutoff?[['booked',566],['open',565],['closed',566],['expired',720]]:[['book'],['keep']]
  for(const [choice,time] of cases){
    const raw=choices||cutoff?checkpoint(slots[startSlot],time,choice==='booked'):initial
    await play(1440,900,120,choice,time,raw)
    await play(1920,1080,100,choice,time,raw)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
