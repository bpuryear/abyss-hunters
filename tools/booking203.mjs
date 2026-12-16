import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {decodeBattle,encodeBattle} from '../single-check.js'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BUILD?.endsWith('Abyss-0.202.0.html')??false
const out=process.env.OUT||'docs/evidence/core203/'+(baseline?'before':'play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viewport={width:1152,height:720}
const log={viewport,runs:[],sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[]}

const advance=(s,time)=>{
  while(s.time<time&&!s.result){step(s);respond(s)}
  assert.equal(s.time,time)
}
const holds=b=>[b.traffic.main.hold,b.traffic.alternate.hold]
async function check(seed,busy=false){
  const time=busy?415:160
  const clock=busy?/^06:55/:/^02:40/
  const prefix=busy?'busy-':''
  const mode='ocean199-2'
  const s=startEncounter(seed,false,0,true,mode,'manual')
  s.battle.wake.automatic=true
  const inputs=[[0,mode,0,'manual']]
  if(busy){
    advance(s,time)
    for(const [key,value] of [['support',0],['repair',null],['survey','Visual']]){
      order(s,key,value)
      inputs.push([time,key,value])
      if(key==='repair')respond(s)
    }
    assert.equal(s.repairing,60)
    assert.equal(s.battle.support.active,0)
    assert.equal(s.battle.observation.until,427)
  }else{
    advance(s,159)
    assert.ok(order(s,'survey','Visual'))
    inputs.push([159,'survey','Visual'])
    advance(s,time)
  }
  const raw=encodeBattle(s,inputs)
  const {state}=decodeBattle(raw)
  const b=state.battle
  const run={seed,baseline,raw,current:holds(b)}
  log.runs.push(run)
  assert.deepEqual(run.current,[210,12])
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(raw=>localStorage.getItem('abyss.single.1')||localStorage.setItem('abyss.single.1',raw),raw)
  await p.goto('http://localhost/play')
  await p.click('[data-act=continueBattle]')
  await p.waitForSelector('#map:visible')
  assert.ok(await p.isVisible('[data-act=pause].active'))
  const helm=async()=>Promise.all(['heading','depth','speed'].map(id=>p.inputValue('#'+id)))
  run.helm=await helm()
  const inspect=async(key,name)=>{
    await p.keyboard.press(key)
    await p.waitForSelector('#panel[open]')
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    run[name]=await p.innerText('#panel')
    await p.screenshot({path:out+'/'+prefix+name+'.jpg',quality:66})
  }
  async function briefing(){
    if(await p.isVisible('#stationsToggle'))await p.click('#stationsToggle')
    await p.click('[data-act=brief]:visible')
    const text=await p.innerText('#panel[open]')
    await p.keyboard.press('Escape')
    if(await p.isVisible('#patrolDesk'))await p.keyboard.press('Escape')
    return text
  }
  if(!baseline)assert.match(await briefing(),busy?/Press Q to open Port waits/:/Press Q to compare exits/)
  await inspect('q','comparison')
  const book='[data-act=bookExit]'
  assert.equal(await p.isVisible(book),!baseline)
  const bounds=async selector=>{
    const r=await p.locator(selector).boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=viewport.width+1&&r.y+r.height<=viewport.height+1,selector)
    return r
  }
  if(busy)assert.equal(await p.locator('[data-act=confirmPassage]').count(),0)
  else run.footer=await bounds('#passageReview footer')
  if(!baseline){
    // Q is a comparison, never implicit consent. Test each key immediately
    // after opening, before any action that would deliberately move focus.
    run.neutral=[]
    for(const key of ['Enter','Space']){
      const heading=await p.locator('#panel[open] h2:focus').count()===1
      await p.keyboard.press(key)
      const kept=await p.isVisible('#panel[open]')&&await p.isVisible(book)&&await p.innerText('#panel')===run.comparison
      run.neutral.push({key,heading,kept})
      if(kept){
        await p.keyboard.press('Escape')
        assert.ok(!await p.isVisible('#panel[open]'))
        assert.ok(await p.isVisible('[data-act=pause].active'))
        assert.deepEqual(await helm(),run.helm)
        assert.match(await p.innerText('#clock'),clock)
      }else{
        // Recover only to collect failures for both keys and both dialogs.
        await p.reload()
        if(await p.isVisible('#chooseSave'))await p.click('#chooseSave')
        await p.click('[data-act=continueBattle]')
        await p.waitForSelector('#map:visible')
      }
      await p.keyboard.press('q')
      await p.waitForSelector('#panel[open]')
      assert.equal(await p.innerText('#panel'),run.comparison)
    }
    if(busy)await p.keyboard.press('Escape')
    else await p.click('#passageReview footer [data-act=close]')
    assert.ok(!await p.isVisible('#panel[open]'))
    assert.deepEqual(await helm(),run.helm)
    assert.match(await p.innerText('#clock'),clock)
    await p.keyboard.press('q')
    await p.waitForSelector('#panel[open]')
    assert.equal(await p.innerText('#panel'),run.comparison)
    run.kept=true
    run.booking=await bounds(book)
    await p.click(book)
    assert.ok(!await p.isVisible('#panel[open]'))
    assert.deepEqual(await helm(),run.helm)
    assert.match(await p.innerText('#clock'),clock)
    if(await p.isVisible('#stationsToggle'))await p.click('#stationsToggle')
    await p.click('[data-act=menu]:visible')
    if(await p.isVisible('#panel [data-act=saveLoad]'))await p.click('#panel [data-act=saveLoad]')
    await p.click('[data-act=saveBattle]')
    await p.click('[data-act=replaceBattle]')
    await p.locator('#panel[open] h2').filter({hasText:'Battle saved'}).waitFor()
    run.saved=await p.evaluate(()=>localStorage.getItem('abyss.single.1'))
    assert.deepEqual(JSON.parse(run.saved)[3].slice(0,-1),inputs)
    const restored=decodeBattle(run.saved).state
    assert.deepEqual(holds(restored.battle),[90,210])
    assert.equal(restored.time,time)
    assert.deepEqual(restored.battle.exitBooking,{lane:'main',time})
    assert.equal(restored.log.filter(line=>line.includes('East exit booked')).length,1)
    assert.deepEqual(restored.battle.observation,b.observation)
    assert.equal(restored.repairing,state.repairing)
    assert.deepEqual(restored.battle.support,b.support)
    await p.reload()
    if(await p.isVisible('#chooseSave'))await p.click('#chooseSave')
    await p.click('[data-act=continueBattle]')
    await p.waitForSelector('#map:visible')
    assert.ok(await p.isVisible('[data-act=pause].active'))
    assert.deepEqual(await helm(),run.helm)
    assert.match(await p.innerText('#clock'),clock)
    if(!busy){
      await inspect('q','restored')
      assert.ok(!await p.isVisible(book))
      await p.keyboard.press('Escape')
    }else{
      if(await p.isVisible('#stationsToggle'))await p.click('#patrolTaskNow')
      assert.ok(await p.isDisabled('[data-act=changeLane]:visible'))
      if(await p.isVisible('#patrolDesk'))await p.keyboard.press('Escape')
      await p.keyboard.press('q')
      assert.ok(!await p.isVisible('#panel[open]'))
      run.brief=await briefing()
      assert.doesNotMatch(run.brief,/Press Q|Q lets you/)
      assert.match(run.brief,/90\s*s/i)
      assert.match(run.brief,/210\s*s/i)
      await p.screenshot({path:out+'/busy-restored.jpg',quality:66})
    }
    await inspect('i','convoy')
    for(const text of [run.restored,run.convoy].filter(Boolean)){
      assert.match(text,/90\s*s/i)
      assert.match(text,/210\s*s/i)
      assert.doesNotMatch(text,/If Fjord reaches the pilot alone/)
    }
  }
  await p.close()
}
try{
  await check(7)
  if(!baseline)await check(28,true)
  if(!baseline)for(const {seed,neutral} of log.runs){
    assert.deepEqual(neutral,['Enter','Space'].map(key=>({key,heading:true,kept:true})),'Q must focus the heading and keep the offer open for seed '+seed)
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
