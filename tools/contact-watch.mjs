// Start 25 seconds before the first report lapses. All ship state comes from the input journal.
import {chromium} from 'playwright-core'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {saveWar} from '../captain-save.js'
const out=process.env.OUT||'results/contact-watch'
await mkdir(out,{recursive:true})
const body=await readFile('dist/Abyss.html')
const result={sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
const state=startCareerPatrol('raider')
const storage={value:null,getItem(){return this.value},setItem(_,v){this.value=v}}
order(state,'survey','Sonar')
while(state.time<167){step(state);respond(state)}
assert.equal(state.battle.reportUntil.C05-state.time,25)
assert.ok(saveWar({version:2,name:'Reid',seed:7},[],state,[[0,'ocean207-2',0,'manual'],[0,'survey','Sonar']],null,storage).ok)
const url='http://localhost/watch'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader'],executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  for(const [width,height,scale] of [[1440,900,120],[1920,1080,100]]){
    const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[
      {name:'options',value:JSON.stringify({scale})},{name:'abyss.captain.1',value:storage.value}
    ]}]}})
    p.setDefaultTimeout(45000)
    p.on('pageerror',e=>result.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    const use=selector=>p.locator(selector+':visible').press('Enter')
    const act=name=>'[data-act='+name+']'
    const contacts=async()=>{
      if(await p.locator('#patrolDesk').isVisible())return
      await use('#contactToggle')
    }
    const advance=async n=>{
      for(let i=0;i<n;i++){
        if(await p.locator('[data-act=pause].active').isVisible())await use(act('pause'))
        await p.clock.fastForward(1000)
      }
      if(!await p.locator('[data-act=pause].active').isVisible())await use(act('pause'))
      await contacts()
    }
    const run={width,height,scale}
    result.runs.push(run)
    const capture=async key=>{
      run[key]=await p.innerText('#weaponDrawer')
      assert.ok(await p.locator("#deskBody").evaluate(el=>el.scrollHeight<=el.clientHeight+1),key+" clipped")
      await p.screenshot({path:out+'/'+width+'-'+key+'.jpg',quality:87})
    }
    await use('#continueCareer')
    await use('#ownWeapons')
    await contacts()
    const position=async()=>p.locator('#helm').boundingBox()
    const original=await position()
    const focused=()=>p.evaluate(()=>document.activeElement.id)
    assert.equal(await p.locator('#patrolDesk #tubePanel').count(),0)
    await use('#centerSable')
    assert.equal(await p.isVisible('#patrolDesk'),true)
    await use('#ownSystems')
    assert.equal(await p.getAttribute('#patrolDesk','data-page'),'Systems')
    await p.keyboard.press('Escape')
    assert.equal(await focused(),'ownSystems')
    await p.keyboard.press('Escape')
    assert.equal(await focused(),'ownWeapons')
    await p.screenshot({path:out+'/'+width+'-helm.jpg',quality:87})
    await contacts()
    await p.locator('#ownWeapons').click()
    assert.deepEqual(await position(),original)
    const heavy=p.locator(act('prepareHeavy'))
    await use(act('prepareHeavy'))
    assert.equal(await heavy.getAttribute('aria-pressed'),'true')
    await capture('inventory')
    await use('[data-unit=C05]')
    assert.equal(await heavy.isEnabled(),true)
    await advance(1)
    assert.equal(await heavy.isEnabled(),false)
    await capture('expiry')
    await advance(1)
    assert.equal(await heavy.isEnabled(),false)
    await use('#deskClose')
    assert.equal(await focused(),'contactToggle')
    assert.equal(await p.isVisible(act('updateContact')),false)
    assert.equal(await p.isVisible('#weaponDrawer'),true)
    await contacts()
    await use(act('updateContact'))
    await advance(5)
    await use('#deskClose')
    await use('#ownWeapons')
    await p.keyboard.press('Escape')
    await use(act('leaveCareer'))
    await use(act('saveCaptainExit'))
    await p.waitForSelector('#continueCareer:visible')
    await p.reload()
    await use('#continueCareer')
    await use('#ownWeapons')
    await contacts()
    assert.match(await p.innerText('#deskBody'),/Updating Kelda · 7 s/)
    await advance(7)
    assert.match(await p.innerText('[data-unit=C05] time'),/03:00/)
    assert.equal(await heavy.isEnabled(),true)
    await use(act('prepareHeavy'))
    await use('[data-unit=P8]')
    await capture('inspection')
    assert.equal(await p.locator(act('fire')).isEnabled(),false)
    await use(act('preparedContact'))
    await advance(24)
    assert.ok(await p.locator(act('fire')).isEnabled())
    await use(act('standDown'))
    await use('[data-unit=P8]')
    await capture('protected')
    assert.match(run.protected,/Protected traffic/)
    assert.match(run.protected,/6 torpedoes/)
    assert.ok(!await heavy.isVisible())
    await use('#speedEdit')
    assert.equal(await p.isVisible('#patrolDesk'),true)
    await p.keyboard.press('ArrowRight')
    await p.keyboard.press('Escape')
    assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('aria-labelledby')),'speedEdit')
    assert.equal(await p.inputValue('#speed'),'10')
    assert.deepEqual(await position(),original)
    await contacts()
    assert.equal(await p.getAttribute('[data-unit=P8]','aria-pressed'),'true')
    assert.equal(await p.innerText('#clock'),'03:25')
    run.helm=await p.innerText('#boatBar')
    await use('#closeWeapons')
    await use('#stationsToggle')
    await p.locator('#deskBody').getByRole('button',{name:'Camera',exact:true}).press('Enter')
    await use(act('foeCam'))
    await p.waitForSelector('#game.exterior #sea:visible')
    assert.equal(await p.getAttribute('#watch','data-mode'),'observer')
    await use('#centerSable')
    assert.equal(await p.getAttribute('#watch','data-mode'),'own')
    await contacts()
    await use('[data-unit=C05]')
    assert.equal(await p.getAttribute('#watch','data-mode'),'own')
    await p.clock.fastForward(100)
    assert.equal(await p.innerText('#clock'),'03:25')
    assert.deepEqual(await position(),original)
    run.camera=await p.getAttribute('#watch','data-mode')
    await p.screenshot({path:out+'/'+width+'-exterior.jpg',quality:87})
    await p.close()
    console.log(width,'passed')
  }
  assert.deepEqual(result.errors,[])
  await writeFile(out+'/report.json',JSON.stringify(result,null,2)+'\n')
}finally{await browser.close()}
