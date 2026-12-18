import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {captainKey,saveWar} from '../captain-save.js'
import {clock} from '../operations.js'

const out=process.env.OUT||'results/station-time'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
const storage={value:null,getItem(){return this.value},setItem(_,v){this.value=v}}
assert.ok(saveWar({version:2,name:'Ames',seed:7},[],startCareerPatrol('raider'),
  [[0,'ocean207-2',0,'manual']],null,storage).ok)
const baseline=process.argv.includes('--baseline')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const result={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),baseline,runs:[],errors:[]}

async function test(width,height,scale){
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:storage.value}]}
  ]}})
  p.setDefaultTimeout(15000)
  p.on('pageerror',e=>result.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto(url)
  const enter=selector=>p.locator(selector+':visible').press('Enter')
  const focus=()=>p.evaluate(()=>document.activeElement.id||document.activeElement.dataset.act||document.activeElement.tagName)
  const time=()=>p.innerText('#clock')
  const helm=()=>p.locator('#helm').boundingBox()
  const panel=p.locator('#panel')
  await enter('#continueCareer')
  assert.equal(await time(),clock(0))
  const initial=await helm()
  assert.ok(initial)
  for(const [station,trigger] of [['brief','#patrolTaskNow'],['damage','#ownSystems'],['changeLane','#patrolTaskNow']]){
    if(!await p.isVisible('#patrolDesk [data-act='+station+']'))await enter(trigger)
    const button=p.locator('#patrolDesk [data-act='+station+']')
    await button.focus()
    const run={width,height,scale,station,before:await focus(),start:await time()}
    result.runs.push(run)
    await button.press('Enter')
    await panel.waitFor()
    await p.waitForTimeout(1200)
    Object.assign(run,{text:await panel.innerText(),focus:await focus(),panel:await panel.boundingBox(),timer:await p.locator('#top .timer').boundingBox(),
      helm:await helm(),during:await time(),actions:await panel.locator('button:visible:enabled').evaluateAll(buttons=>buttons.map(b=>{
        const r=b.getBoundingClientRect()
        return {name:b.dataset.act||b.innerText,reachable:b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
      }))})
    await p.screenshot({path:out+'/'+width+'-'+station+'.jpg',quality:90,fullPage:true})
    await p.keyboard.press('Escape')
    await panel.waitFor({state:'hidden'})
    run.after=await focus()
    run.end=await time()
    console.log(width,station,run.actions.length,'actions',run.before,run.focus,run.after)
    assert.equal(run.before,station)
    assert.equal(run.focus,station==='damage'?'close':'panelTitle')
    assert.equal(run.after,station)
    assert.ok(run.actions.some(a=>a.name==='close'))
    for(const action of run.actions)assert.ok(action.reachable,action.name)
    assert.deepEqual([run.start,run.during,run.end],Array(3).fill(clock(0)))
    assert.deepEqual(run.helm,initial)
    if(!baseline){
      assert.match(run.text,/Return deadline · 24 h remaining/i)
      assert.doesNotMatch(run.text,/1440:00|86400s|within 24 hours/)
      if(station==='changeLane'){
        assert.ok(run.panel.y>=run.timer.y+run.timer.height)
        assert.match(run.text,/06:13:30–06:15:04 UTC/)
      }
    }
  }
  if(!baseline){
    if(await p.isVisible('#patrolDesk'))await p.keyboard.press('Escape')
    await p.keyboard.press('Escape')
    await enter('[data-act=leaveCareer]')
    await enter('#panel [data-act=menu]')
    assert.equal(await p.innerText('#panelTitle'),'Patrol paused')
    assert.equal(await time(),clock(0))
    await p.keyboard.press('Escape')
    await p.keyboard.press('i')
    await enter('[data-inspect=G1]')
    await enter('[data-act=followCivilian]')
    await p.waitForSelector('#game.exterior #sea:visible')
    const read=async()=>({subject:await p.innerText('#watch span'),time:await time(),helm:await helm()})
    const before=await read()
    assert.match(before.subject,/Fjord/i)
    await p.keyboard.press('p')
    await p.waitForSelector('#photoTools:visible')
    assert.match(await p.innerText('#subject'),/Fjord/i)
    await p.keyboard.press('Escape')
    await p.waitForSelector('#photoTools',{state:'hidden'})
    const after=await read()
    assert.equal(after.time,clock(0))
    assert.deepEqual(after,before)
    result[width]={cancel:'Patrol paused',before,after}
  }
  await p.close()
}
try{
  await test(1440,900,120)
  await test(1920,1080,100)
  assert.deepEqual(result.errors,[])
  result.passed=true
}finally{
  await writeFile(out+'/results.json',JSON.stringify(result,null,2)+'\n')
  await browser.close()
}
