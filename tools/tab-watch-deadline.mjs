// npm run build && npm run offline && node tools/tab-watch-deadline.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startEncounter} from '../planner.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'
import {encodeBattle,record} from '../single-check.js'

// journal204.test.js, one second before the manual save. Let the UI rotate
// this checkpoint into the backup so both slots have useful distinct data.
function journals(withReport=true){
  const mode='ocean204-2',inputs=[[0,mode,0,'manual']]
  const s=startEncounter(7,false,0,true,mode,'manual')
  s.battle.wake.automatic=true
  function advance(to){
    while(s.time<to){
      step(s)
      assert.ok(!s.result)
      respond(s)
    }
  }
  order(s,'speed',0)
  record(inputs,s,'speed',0)
  advance(160)
  assert.ok(order(s,'bookExit'))
  record(inputs,s,'bookExit')
  if(!withReport){
    advance(1320)
    return encodeBattle(s,inputs)
  }
  advance(1315)
  assert.ok(order(s,'survey','Visual'))
  record(inputs,s,'survey','Visual')
  advance(1318)
  const backup=encodeBattle(s,inputs)
  advance(1319)
  return {manual:encodeBattle(s,inputs),backup}
}

const expected=journals()
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'results/tab-watch-deadline'
await mkdir(out,{recursive:true})
const url='http://localhost/play',key='abyss.single.1',viewport={width:1440,height:900}
const speech=process.argv.includes('--speech')
const browser=await chromium.launch({headless:!speech,executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:[...(speech?['--force-renderer-accessibility=complete']:[]),'--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),expected,errors:[]}
try{
  const context=await browser.newContext({viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:key,value:expected.backup}]}
  ]}})
  const page=await context.newPage()
  page.on('pageerror',e=>report.errors.push(e.message))
  await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const action=name=>page.locator('[data-act='+name+']:visible')
  const capture=name=>page.screenshot({path:out+'/'+name+'.png'})
  async function unchanged(){
    const slots=await page.evaluate(key=>({manual:localStorage.getItem(key),backup:localStorage.getItem(key+'.backup')}),key)
    assert.deepEqual(slots,expected)
  }
  async function paused(time){
    await page.waitForSelector('#map:visible')
    await page.waitForSelector('[data-act=pause].active')
    assert.equal((await page.innerText('#clock')).split(' ')[0],time)
  }
  async function advance(time){
    // Stop on the displayed second using the normal pause control at 1×.
    await page.evaluate(time=>{
      const clock=document.querySelector('#clock'),pause=document.querySelector('[data-act=pause]')
      const observer=new MutationObserver(()=>{
        if(!clock.textContent.startsWith(time))return
        observer.disconnect()
        if(!pause.classList.contains('active'))pause.click()
      })
      observer.observe(clock,{childList:true,characterData:true,subtree:true})
      pause.click()
    },time)
    await paused(time)
  }
  async function watch(){
    await page.keyboard.press('k')
    await page.waitForSelector('#allLog:visible')
  }
  await page.goto(url)
  await action('continueBattle').click()
  await paused('21:58')
  await advance('21:59')
  if(await page.isVisible('#stationsToggle'))await page.click('#stationsToggle')
  await action('menu').click()
  if(await action('saveLoad').isVisible())await action('saveLoad').click()
  await action('saveBattle').click()
  await action('replaceBattle').click()
  await page.getByText('Battle saved',{exact:true}).waitFor()
  await unchanged()
  await action('close').click()
  if(await page.isVisible('#patrolDesk'))await page.keyboard.press('Escape')
  await paused('21:59')
  await advance('22:00')
  await watch()
  await page.locator('#logClock').press('ArrowLeft')
  report.review=await page.innerText('#watchReading')
  assert.match(report.review,/Review 21:59/)
  assert.match(await page.innerText('#clock'),/^22:00/)
  await capture('review')
  await page.reload()
  if(speech){
    // Let Orca finish its automatic page read before measuring focus speech.
    await page.waitForTimeout(9000)
    await page.locator('#chooseSave').focus()
    await page.waitForTimeout(1500)
    await page.keyboard.press('Enter')
  }else if(await page.isVisible('#chooseSave'))await page.click('#chooseSave')
  await unchanged()
  for(const [name,time,left,seconds,outcome] of [
    ['continueBattle','21:59','98:01',8,'Assignment due 22:00'],
    ['resumeTab','22:00','98:00',7,'Assignment expired']
  ]){
    if(speech){
      if(name==='resumeTab')await page.keyboard.press('Tab')
      await page.waitForTimeout(25000)
      assert.ok(await action(name).evaluate(el=>document.activeElement===el))
    }else await action(name).hover()
    const text=await page.innerText('.menuBrief')
    report[name]=text
    await capture(name)
    for(const part of [time+' elapsed',left+' left','East exit selected','Report in '+seconds+'s','East exit booked · East open',outcome]){
      assert.ok(text.includes(part),text)
    }
  }
  if(speech){
    await page.keyboard.press('Shift+Tab')
    await page.waitForTimeout(25000)
    assert.equal(await page.innerText('.menuBrief'),report.continueBattle)
    await page.keyboard.press('Tab')
    await page.waitForTimeout(25000)
    assert.equal(await page.innerText('.menuBrief'),report.resumeTab)
    await unchanged()
    await page.keyboard.press('Enter')
  }else{
    const ax=await page.context().newCDPSession(page)
    const baseline=process.argv.includes('--original-order')
    report.visits=[]
    await page.mouse.move(1,1)
    await action('resumeTab').focus()
    for(const keypress of ['', 'Shift+Tab', 'Tab', 'Shift+Tab', 'Tab']){
      if(keypress)await page.keyboard.press(keypress)
      const tab=keypress!=='Shift+Tab'
      const button=action(tab?'resumeTab':'continueBattle')
      assert.ok(await button.evaluate(el=>el===document.activeElement))
      const name=await button.textContent()
      const {nodes}=await ax.send('Accessibility.getFullAXTree')
      const desc=nodes.find(n=>n.role.value==='button'&&n.name?.value===name)?.description?.value
      const outcome=tab?'Assignment expired':'Assignment due 22:00'
      assert.ok(desc?.startsWith(baseline?'Sable · ':outcome+'. Sable · '),desc)
      assert.equal(desc.split('Assignment ').length,2)
      for(const fact of [outcome,tab?'Report in 7 seconds':'Report in 8 seconds','After loading, Space to resume',
        'East exit selected','East exit booked','East open','Speed 0 knots','Depth 38 meters']){
        assert.equal(desc.split(fact).length,2,desc)
      }
      assert.equal(desc.includes('Manual save unchanged'),tab)
      report.visits.push(name+' button. '+desc)
      await unchanged()
    }
    // A second window replaces the manual save while the tab button has focus.
    const writer=await page.context().newPage()
    await writer.route(url,r=>r.fulfill({body:'<title>Writer</title>',contentType:'text/html'}))
    await writer.goto(url)
    const same=journals(false)
    assert.ok(same)
    for(const journal of [same,expected.manual]){
      await writer.evaluate(([k,v])=>localStorage.setItem(k,v),[key,journal])
      await page.waitForFunction(time=>document.querySelector('[data-act=continueBattle]').textContent.includes(time),
        journal===same?'22:00':'21:59')
      const manual=await page.textContent('#manualSummary')
      if(journal===same){
        assert.match(manual,/^Sable .*Assignment expired/)
        assert.doesNotMatch(manual,/Report in/)
      }
      const text=await page.textContent('#tabSummary')
      assert.match(text,/Report in 7 seconds/)
      assert.equal(text.startsWith('Assignment expired.'),!baseline&&journal!==same,text)
      assert.equal(text.split('Assignment expired').length,2)
    }
    await writer.close()
    await unchanged()
    assert.ok(await action('resumeTab').evaluate(el=>document.activeElement===el))
    await page.keyboard.press('Enter')
  }
  await paused('22:00')
  await unchanged()
  await capture('restored')
  await advance('22:07')
  await watch()
  report.rows=await page.locator('#allLog [data-time]').evaluateAll(rows=>rows.map(row=>[Number(row.dataset.time),row.innerText]))
  await capture('events')
  assert.deepEqual(report.rows.filter(([,text])=>/Assignment expired/.test(text)).map(([time])=>time),[1320])
  assert.deepEqual(report.rows.filter(([,text])=>/Visual .* reported/.test(text)).map(([time])=>time),[1327])
  await unchanged()
  assert.deepEqual(report.errors,[])
  report.passed=true
  console.log('Watch at 21:59 recovered live 22:00 with one expiry and one 22:07 report.')
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
