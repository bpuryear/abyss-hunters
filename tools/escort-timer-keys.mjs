// #397 #102. Compare native button activation with the global pause shortcut.
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {captainKey} from '../captain-save.js'

const {BUILD='dist/Abyss.html',OUT='results/escort-clock'}=process.env
const body=await readFile(BUILD)
const raw=(await readFile('docs/evidence/incoming-watch/close.json','utf8')).trim()
const hash=data=>createHash('sha256').update(data).digest('hex')
const baseline=process.argv.includes('--baseline')
const report={baseline,build:hash(body),save:hash(raw),runs:[],errors:[],passed:false}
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
