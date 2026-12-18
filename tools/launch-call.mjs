// OUT=/tmp/launch-call node tools/launch-call.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {fixture} from './prepared-order.mjs'
import {captainKey} from '../captain-save.js'

const out=process.env.OUT||'/tmp/launch-call',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
const baseline=process.argv.includes('--prior-clock')
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[],passed:false}
await mkdir(out,{recursive:true})
async function play(kind,weapon,time,width,height,scale,cancel=false){
  const raw=fixture(kind)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true,followHits:false})}]}
  ]}})
  const name=width+'-'+(cancel?'cancel':kind)
  const shot=stage=>p.screenshot({path:out+'/'+name+'-'+stage+'.jpg',quality:90})
  const run={name,scale,time}
  report.runs.push(run)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await p.click('#continueCareer')
    await p.click('#ownWeapons')
    const fire=p.locator('#weaponDrawer [data-act=fire]')
    assert.match(await fire.innerText(),/Launch · Kelda/i)
    assert.equal(await p.innerText('#clock'),'00:'+time)
    run.ready=await p.innerText('#tubeNote')
    assert.equal(run.ready.includes('Launch keeps time paused'),!baseline)
    await shot('ready')
    const launch=()=>width===1440?fire.press('Enter'):fire.click()
    if(cancel)await p.click('#weaponDrawer [data-act=standDown]')
    else{
      await launch()
      await p.clock.fastForward(3000)
      assert.equal(await p.innerText('#clock'),'00:'+time)
      assert.ok(await p.isVisible('[data-act=pause].active'))
      assert.ok(await fire.isDisabled())
      const note=p.locator('#tubeNote')
      run.note=await note.innerText()
      assert.equal(run.note,weapon+(kind==='vls'?' in flight':' in water')+(baseline?'':' · Resume time for report'))
      run.timer=await fire.innerText()
      assert.equal(run.timer,'Report in 00:'+(kind==='vls'?24:36))
      assert.equal(await p.innerText('#weaponTarget'),'Launched at Kelda')
      assert.equal(await p.innerText('#ownWeapons small'),kind==='vls'?'In flight':'In water')
      assert.ok(await note.evaluate(e=>e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1))
      await shot('weapons')
    }
    await p.click('#ownWeapons')
    if(!cancel){
      // Sable's station keeps the committed weapon while the chart shows its timer.
      const station=p.locator('#ownWeapons small')
      if(baseline)assert.ok(!await station.isVisible())
      else{
        assert.ok(await station.isVisible())
        assert.equal(await station.innerText(),kind==='vls'?'In flight':'In water')
        assert.equal(await station.getAttribute('data-detail'),'Target · Kelda')
        assert.equal(await station.getAttribute('data-round'),weapon)
      }
      run.flight=await p.innerText('#wakeTitle')
      assert.equal(run.flight,(kind==='vls'?'Your VLS':'Your torpedo')+' · Kelda')
      assert.equal(await p.innerText('#wakePlan'),'00:'+(kind==='vls'?24:36)+' to report')
      for(const selector of ['#wakeTitle','#wakePlan','[data-act=trackWeapon]']){
        const el=p.locator(selector)
        assert.ok(await el.isVisible())
        assert.ok(await el.evaluate(node=>{
          const r=node.getBoundingClientRect()
          return node.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        }),selector)
      }
      await shot('chart')
    }
    await p.keyboard.press('k')
    await p.waitForSelector('#allLog:visible')
    const rows=p.locator('#allLog [data-time="'+time+'"]')
    run.lines=await rows.allInnerTexts()
    assert.ok(run.lines.some(line=>line.includes('ready. Awaiting launch order.')))
    const launches=run.lines.filter(line=>line.includes(' launched'))
    assert.equal(launches.length,cancel?0:1)
    if(cancel)assert.ok(run.lines.includes('Kelda · Heavy torpedo stood down by captain. Round retained.'))
    else{
      assert.equal(run.lines[0],weapon+' launched · Kelda.')
      await p.keyboard.press('/')
      await p.keyboard.type('launched Kelda')
      await p.keyboard.press('Enter')
      assert.equal(await p.inputValue('#logClock'),String(time))
      assert.equal(await p.locator('#allLog [data-time]:visible').count(),1)
      await p.keyboard.press('Escape')
    }
    await shot('watch')
    await p.keyboard.press('Escape')
    await p.waitForSelector('#panel',{state:'hidden'})
    assert.equal(await p.innerText('#clock'),'00:'+time)
    assert.ok(await p.isVisible('[data-act=pause].active'))
    if(!cancel){
      await p.click('#ownWeapons')
      await p.click('[data-act=pause]')
      await p.clock.fastForward(1000)
      run.resumed=await fire.innerText()
      assert.equal(run.resumed,'Report in 00:'+(kind==='vls'?23:35))
      assert.doesNotMatch(await p.innerText('#tubeNote'),/Resume time/)
      // Reload the same unspent round and launch with time running.
      await p.reload()
      await p.click('#continueCareer')
      await p.click('#ownWeapons')
      await p.click('[data-act=pause]')
      assert.doesNotMatch(await p.innerText('#tubeNote'),/paused/)
      await launch()
      await p.clock.fastForward(1000)
      run.running=await fire.innerText()
      assert.equal(run.running,run.resumed)
      assert.doesNotMatch(await p.innerText('#tubeNote'),/Resume time/)
    }
    console.log(name,run.lines[0])
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]]){
    await play('heavy','Heavy torpedo',36,...size)
    await play('single','Single torpedo',16,...size)
    await play('vls','VLS',20,...size)
    await play('heavy','Heavy torpedo',36,...size,true)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
