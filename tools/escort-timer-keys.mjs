// #397 #102. Compare native button activation with the global pause shortcut.
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'

const {BUILD='dist/Abyss.html',OUT='results/escort-timer-keys'}=process.env
const body=await readFile(BUILD)
const raw=(await readFile('docs/evidence/incoming-watch/close.json','utf8')).trim()
const hash=data=>createHash('sha256').update(data).digest('hex')
const baseline=process.argv.includes('--baseline')
const report={baseline,evade:process.argv.includes('--evade'),watch:process.argv.includes('--watch'),build:hash(body),save:hash(raw),runs:[],errors:[],passed:false}
await mkdir(OUT,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
report.browser=browser.version()
async function run(width,height,scale){
  const origin='http://localhost',url=origin+'/play'
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true,reduceMotion:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const row={width,height,scale,trials:[]}
  report.runs.push(row)
  const pause='#top [data-act=pause]'
  const press=key=>p.keyboard.press(key)
  const state=()=>p.evaluate(()=>({
    clock:document.querySelector('#clock').textContent,
    paused:document.querySelector('#top [data-act=pause]').classList.contains('active'),
    rate:document.querySelector('#top [data-act=rate]').textContent,
    focus:document.activeElement.dataset.act||document.activeElement.id,
    menu:!!document.querySelector('dialog[open] [data-act=leaveCareer]'),
    time:!!document.querySelector('#patrolDesk:not([hidden])[data-page=Time]'),
    exterior:document.querySelector('#game').classList.contains('exterior'),
    helm:['heading','speed','depth'].map(id=>document.getElementById(id).value)
  }))
  async function evadeTrials(){
    const button='#crewCall [data-act=evade]'
    const crew=()=>p.innerText('#crewCall')
    const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
    for(const mode of ['keyboard','pointer','desk','running','remap']){
      const remap=mode==='remap',running=mode==='running'
      if(mode!=='keyboard'){
        await p.evaluate(([key,raw,remap])=>{
          localStorage.setItem(key,raw)
          if(remap){
            const options=JSON.parse(localStorage.getItem('options'))
            options.keys={pause:'KeyX',log:'KeyK',view:'KeyV',rate:'KeyT'}
            localStorage.setItem('options',JSON.stringify(options))
          }
        },[captainKey,raw,remap])
        await p.reload()
        await p.locator('#continueCareer').press('Enter')
      }
      if(mode==='desk')await p.locator('#contactToggle').press('Enter')
      else await p.locator('#ownWeapons').press('Enter')
      if(running)await p.locator(pause).press('Enter')
      const t={mode,before:await state(),warning:await crew()}
      row.trials.push(t)
      const shot=stage=>p.screenshot({path:OUT+'/'+width+'-'+mode+'-'+stage+'.jpg',quality:89})
      if(mode==='keyboard')await shot('before')
      if(mode==='pointer'){
        const r=await p.locator(button).boundingBox()
        await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
      }else{
        await p.locator(button).focus()
        const k=mode==='keyboard'?'Space':'Enter'
        await p.keyboard.down(k)
        await p.keyboard.down(k)
        await p.keyboard.up(k)
      }
      t.accepted=await state()
      t.receipt=await crew()
      assert.equal(t.accepted.paused,!running)
      assert.equal(t.accepted.clock,'02:27')
      assert.match(t.receipt,/45s left/)
      assert.deepEqual(t.accepted.helm,t.before.helm)
      if(!baseline){
        assert.equal(t.accepted.focus,'pause')
        assert.equal(t.warning.includes('Evade keeps time paused'),!running)
        assert.equal(t.receipt.includes('Paused'),!running)
      }
      if(mode==='keyboard')await shot('accepted')
      await press(remap?'x':'Space')
      await p.clock.fastForward(1000)
      t.next=await state()
      t.desk=await p.isVisible('#patrolDesk')?await p.innerText('#deskTitle'):null
      t.after=await crew()
      console.log(width,mode,t.accepted.focus,t.next.clock,t.desk)
      if(!baseline){
        assert.equal(t.next.paused,running)
        assert.equal(t.next.clock,running?'02:27':'02:28')
        assert.equal(t.desk,null)
        assert.match(t.after,running?/45s left/:/44s left/)
      }
      if(!t.next.paused)await p.locator(pause).press('Enter')
      if(await p.isVisible('#patrolDesk'))await p.locator('#deskClose').press('Enter')
      if(await p.isVisible('#weaponDrawer'))await p.locator('#closeWeapons').press('Enter')
      assert.equal(await slot(),raw)
      await press('Escape')
      await p.locator('[data-act=leaveCareer]').press('Enter')
      await p.locator('[data-act=saveCaptainExit]').press('Enter')
      await p.waitForSelector('#continueCareer:visible')
      const saved=await slot()
      t.saved=hash(saved)
      const replay=value=>loadCaptain({getItem:()=>value}).replay
      const restored=replay(saved)
      assert.deepEqual(restored.inputs,[...replay(raw).inputs,[147,'evade',null]])
      assert.deepEqual(restored.state.battle.prepared,replay(raw).state.battle.prepared)
      await p.reload()
      await p.locator('#continueCareer').press('Enter')
      assert.equal((await state()).clock,t.next.clock)
      assert.equal(await slot(),saved)
    }
  }
  async function watchTrials(){
    const watch=p.locator('#top [data-act=watchHistory]')
    const modal='#panel[open] #watchHistory'
    const close='#panel [data-act=close]'
    for(const exterior of [false,true]){
      if(exterior){
        await press('v')
        await p.waitForSelector('#game.exterior #sea:visible')
      }
      for(const paused of [true,false]){
        if(!paused){
          await press('t')
          await p.locator(pause).press('Enter')
        }
        await watch.press('Enter')
        await p.waitForSelector(modal)
        assert.equal((await state()).focus,'logClock')
        await press('ArrowLeft')
        assert.equal(await p.inputValue('#logClock'),'146')
        const label=await p.innerText(close)
        assert.equal(label,paused?'Close Watch · Stay paused':'Close Watch · Resume at 2×')
        await press('Escape')
        const before=await state()
        assert.equal(before.focus,'watchHistory')
        assert.equal(before.paused,paused)
        assert.equal(before.exterior,exterior)
        await p.keyboard.down('Space')
        await p.keyboard.down('Space')
        await p.keyboard.up('Space')
        const opened=await p.isVisible(modal)
        const after=await state()
        row.trials.push({label,before,opened,after})
        console.log(width,exterior,paused,opened,after.focus)
        if(paused)await p.screenshot({path:OUT+'/'+width+'-'+(exterior?'sea':'chart')+'.jpg',quality:90})
        assert.equal(opened,!baseline)
        if(opened){
          assert.equal(after.focus,'logClock')
          assert.equal(await p.inputValue('#logClock'),'147')
          assert.equal(await p.innerText(close),label)
          if(process.argv.includes('--decision')){
            const hint=await p.evaluate(()=>getComputedStyle(document.querySelector('#crewCall'),'::after').content)
            row.trials.at(-1).hint=hint
            assert.equal(hint,JSON.stringify(paused?'Close Watch to respond while paused':'Close Watch to respond'))
          }
          await p.clock.fastForward(1500)
          await press('Escape')
        }else{
          assert.equal(after.paused,!paused)
          await p.locator(pause).press('Enter')
          await watch.focus()
        }
        assert.deepEqual(await state(),before)
        assert.match(await p.innerText('#crewCall'),/Evade within 7s/)
        assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
        if(!paused){
          await p.locator(pause).press('Enter')
          await p.locator('#top [data-act=rate]').press('Enter')
          await p.locator('#patrolDesk [data-rate="1"]').press('Enter')
        }
      }
    }
    await p.locator('#crewCall [data-act=evade]').press('Space')
    assert.match(await p.innerText('#crewCall'),/Sable evading.*[\s\S]*45s left/)
    assert.equal((await state()).paused,true)
    await press('Escape')
    await p.locator('[data-act=leaveCareer]').press('Enter')
    await p.locator('[data-act=saveCaptainExit]').press('Enter')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await p.evaluate(k=>localStorage.getItem(k),captainKey)
    row.evaded=hash(saved)
    const replay=value=>loadCaptain({getItem:()=>value}).replay
    const restored=replay(saved)
    assert.deepEqual(restored.inputs.slice(0,-1),replay(raw).inputs)
    assert.deepEqual(restored.inputs.at(-1).slice(0,2),[147,'evade'])
    assert.equal(restored.state.battle.incoming.evaded,147)
    await p.reload()
    await p.locator('#continueCareer').press('Enter')
    assert.equal((await state()).clock,'02:27')
    assert.match(await p.innerText('#crewCall'),/45s left/)
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await p.locator('#continueCareer').press('Enter')
    assert.match(await p.innerText('#crewCall'),/Evade within 7s/)
    const initial=await state()
    assert.equal(initial.paused,true)
    assert.equal(initial.clock,'02:27')
    if(report.evade)return await evadeTrials()
    if(report.watch)return await watchTrials()
    for(const exterior of [false,true]){
      if(exterior){
        await press('v')
        await p.waitForSelector('#game.exterior #sea:visible')
      }
      for(const action of ['rate','menu']){
        const button=p.locator('#top [data-act='+action+']')
        for(const key of ['Enter','Space']){
          await button.focus()
          await p.keyboard.down(key)
          await p.keyboard.down(key)
          await p.keyboard.up(key)
          const now=await state()
          row.trials.push({action,key,...now})
          console.log(width,exterior,action,key,JSON.stringify(now))
          if(key==='Space'&&!exterior)await p.screenshot({path:OUT+'/'+width+'-'+action+'.jpg',quality:90})
          const opened=!(baseline&&key==='Space')
          assert.equal(now.paused,opened)
          assert.equal(now.menu,opened&&action==='menu')
          assert.equal(now.time,opened&&action==='rate')
          assert.equal(now.exterior,exterior)
          assert.deepEqual(now.helm,initial.helm)
          assert.equal(now.rate,initial.rate)
          if(opened){
            await press('Escape')
            assert.equal((await state()).focus,action)
          }
          else await p.locator(pause).press('Enter')
          await p.clock.fastForward(1100)
          assert.equal((await state()).clock,initial.clock)
          assert.match(await p.innerText('#crewCall'),/Evade within 7s/)
          assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
        }
      }
      if(!exterior){
        await p.locator('#map').focus()
        await press('Space')
        assert.equal((await state()).paused,false)
        await press('Space')
        assert.equal((await state()).paused,true)
      }
    }
    for(const input of ['pointer','keyboard']){
      await p.locator('#top [data-act=rate]').press('Enter')
      const speed=p.locator('#patrolDesk [data-rate="2"]')
      if(input==='pointer')await speed.click()
      else await speed.press('Enter')
      const selected=await state()
      assert.equal(selected.rate,'2×')
      assert.equal(selected.paused,true)
      await press('k')
      await p.waitForSelector('#watchHistory')
      await press('Escape')
      const returned=await state()
      assert.equal(selected.focus,baseline?'rate':'pause')
      assert.equal(returned.focus,selected.focus)
      await press('Space')
      const resumed=await state()
      row.trials.push({input,selected,returned,resumed})
      assert.equal(resumed.paused,false)
      assert.equal(resumed.rate,'2×')
      assert.equal(resumed.time,false)
      await press('Space')
      assert.equal((await state()).paused,true)
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
    }
    // Run the simulation only after measuring both identical warning windows.
    await press('Space')
    await p.clock.fastForward(1000)
    row.running=await state()
    assert.equal(row.running.clock,'02:29')
    assert.match(await p.innerText('#crewCall'),/Evade within 5s/)
  }finally{await p.close()}
}
try{
  await run(1440,900,120)
  await run(1920,1080,150)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(OUT+'/report.json',JSON.stringify(report,null,2)+'\n')
}
