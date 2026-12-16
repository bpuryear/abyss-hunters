// BUILD=/tmp/region-before.html OUT=/tmp/regions-old node tools/region-orders.mjs --baseline
// BUILD=/tmp/region-new.html OUT=/tmp/regions-new node tools/region-orders.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {roster,patrolWindow,validFleet} from '../breakwater.js'
import {clock} from '../operations.js'
import {vesselFor} from '../regions.js'
import {schedule} from '../traffic.js'
import {voyageInfo} from '../voyage.js'
import {seaState} from '../weather.js'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/region-orders'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const context=await browser.newContext({viewport:{width:1280,height:720}})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),regions:[],errors:[],losses:[]}
context.on('weberror',e=>report.errors.push(e.error().message))
await context.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
const p=await context.newPage()
await p.addInitScript(()=>{
  window.writes=[]
  for(const method of ['setItem','removeItem','clear']){
    const original=Storage.prototype[method]
    Storage.prototype[method]=function(key,...args){
      window.writes.push([method,key])
      return original.call(this,key,...args)
    }
  }
})
const storage=()=>p.evaluate(()=>[localStorage,sessionStorage].map(store=>Object.fromEntries(Object.entries(store).sort())))
const compact=text=>text.toLowerCase().replace(/\s+/g,'')
try{
  for(let region=0;region<4;region++){
    await p.goto(url)
    await p.click('#referenceMenu')
    await p.click('#home [data-act=periods]')
    await p.click('#panel [data-region="'+region+'"]')
    await p.click('#panel [data-act=enterPeriod]')
    await p.waitForSelector('.met tbody tr')
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.mouse.move(1,1)
    const before=await storage(),board=JSON.parse(before[0]['abyss.breakwater.1.'+region])
    assert.equal(board.region,region)
    const expected=roster.slice(0,3).map(({title},i)=>{
      const crossing=schedule(board,i)
      return {title,limit:clock(patrolWindow(board,i)),ship:vesselFor(board,'P'+crossing.slot).name,
        closes:clock(crossing.closes),opens:clock(crossing.opens)}
    })
    const run={region,expected,stages:{}}
    report.regions.push(run)
    const forecast=expected.map((_,i)=>[1,2,3,4,5].map(day=>seaState(board,i,day).toLowerCase()))
    await p.evaluate(()=>window.writes.length=0)
    async function inspect(stage,i,route='job'){
      const s=run.stages[stage]=await p.evaluate(()=>{
        const q=sel=>document.querySelector(sel)
        const all=sel=>[...document.querySelectorAll('#panel '+sel)].filter(el=>el.checkVisibility())
        const radio=id=>{
          const el=q('#'+id)
          return el?.checked??el?.getAttribute('aria-checked')==='true'
        }
        return {radios:all(':is(#quickRoute,#sailRoute):is(input[type=radio],[role=radio])').map(el=>el.id).sort(),
          markers:all('button[data-pick]').map(el=>[+el.dataset.pick,el.ariaPressed]),
          chosen:all('.met tbody tr').findIndex(row=>row.classList.contains('chosen')),
          forecast:all('.met tbody tr').map(row=>[...row.querySelectorAll('td')].map(td=>td.innerText.trim().toLowerCase())),
          brief:q('#lineBrief')?.innerText.replace(/\s+/g,' '),quick:radio('quickRoute'),sail:radio('sailRoute'),
          launch:all(':is(button[data-job],button[data-voyage])').map(el=>el.dataset.job!=null?['job',+el.dataset.job]:['voyage',+el.dataset.voyage]),
          focus:document.activeElement.dataset.pick,ring:document.activeElement.matches(':focus-visible'),writes:window.writes}
      })
      await p.screenshot({path:out+'/'+region+'-'+stage+'.jpg',quality:88})
      assert.deepEqual(await storage(),before)
      assert.deepEqual(s.writes,[])
      if(baseline)return s
      assert.deepEqual(s.markers,[0,1,2].map(index=>[index,String(index===i)]))
      assert.deepEqual(s.forecast,forecast)
      assert.equal(s.chosen,i)
      assert.deepEqual(s.launch,[[route,i]])
      assert.deepEqual(s.radios,['quickRoute','sailRoute'])
      assert.equal(s.quick,route==='job')
      assert.equal(s.sail,route==='voyage')
      if(route==='job')for(const value of Object.values(expected[i]))
        assert.ok(compact(s.brief).includes(compact(value)),value+' absent from '+s.brief)
      if(route==='voyage')for(const path of ['direct','tender']){
        const info=voyageInfo(board,{route:path,job:i,elapsed:0})
        assert.ok(s.brief.includes(clock(info.dispatch)))
        assert.ok(s.brief.includes(clock(patrolWindow(board,i)+info.window)))
      }
      if(stage.startsWith('arrow'))assert.ok(s.ring&&s.focus===String(i))
      return s
    }
    const start=await inspect('board',0)
    console.log(region,start.markers.length,start.launch.length,start.forecast.length)
    if(baseline&&!start.markers.length)report.losses.push({region,issue:'No separate assignment selection'})
    else{
      await p.click('button[data-pick="0"]')
      await p.keyboard.press('ArrowRight')
      await inspect('arrow-second',1)
      await p.keyboard.press('ArrowRight')
      await inspect('arrow-third',2)
      await p.keyboard.press('ArrowLeft')
      await inspect('arrow-return',1)
      await p.click('#sailRoute')
      await inspect('sail',1,'voyage')
      await p.locator('[data-pick="1"]').press('End')
      await inspect('arrow-sail',2,'voyage')
      await p.keyboard.press('ArrowLeft')
      await p.click('#quickRoute')
      await inspect('quick',1)
    }
    if(!baseline&&region===0){
      const cleared={...board,turn:2,fleet:[0,2,0,0],journal:[{job:1,won:true,time:240}],report:'Second assignment complete.'}
      assert.ok(validFleet(cleared))
      await p.evaluate(c=>localStorage.setItem('abyss.breakwater.1.0',JSON.stringify(c)),cleared)
      await p.reload()
      await p.click('#referenceMenu')
      await p.click('#home [data-act=periods]')
      await p.click('#panel [data-region="0"]')
      await p.click('#panel [data-act=enterPeriod]')
      assert.ok(await p.isDisabled('[data-pick="1"]'))
      await p.locator('[data-pick="0"]').press('ArrowRight')
      assert.ok(await p.isVisible('[data-job="2"]'))
      await p.screenshot({path:out+'/cleared.jpg',quality:88})
      await p.keyboard.press('ArrowLeft')
      assert.ok(await p.isVisible('[data-job="0"]'))
      report.clearedSequence=[0,2,0]
    }
    if(!baseline&&region===2){
      await p.setViewportSize({width:960,height:600})
      await p.evaluate(()=>localStorage.setItem('options',JSON.stringify({scale:120})))
      await p.reload()
      await p.click('#referenceMenu')
      await p.click('#home [data-act=periods]')
      await p.click('#panel [data-region="2"]')
      await p.click('#panel [data-act=enterPeriod]')
      await p.locator('[data-pick="0"]').press('ArrowRight')
      await p.keyboard.press('Tab')
      await p.keyboard.press('ArrowRight')
      await p.keyboard.press('Tab')
      assert.equal(await p.evaluate(()=>document.activeElement.dataset.voyage),'1')
      await p.keyboard.press('Enter')
      report.passage=[]
      async function phase(name,key){
        await p.waitForSelector('#voyageKeys[data-phase='+name+']')
        const state=await p.evaluate(()=>{
          const panel=document.querySelector('#panel')
          return {key:document.activeElement.dataset.sail,ring:document.activeElement.matches(':focus-visible'),
            elapsed:panel.querySelector('#elapsed').textContent,overflow:[panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight]}
        })
        report.passage.push({name,...state})
        await p.screenshot({path:out+'/'+report.passage.length+'-'+name+'.jpg',quality:90})
        assert.equal(state.key,key)
        assert.ok(state.ring)
        assert.deepEqual(state.overflow,[0,0])
      }
      async function fast(){
        for(let n=0;n<3;n++)await p.keyboard.press('Tab')
        assert.equal(await p.evaluate(()=>document.activeElement.dataset.sail),'128')
        await p.keyboard.press('Enter')
      }
      await phase('sailing','0')
      await fast()
      await phase('dispatch','direct')
      await p.keyboard.press('Tab')
      await p.keyboard.press('Enter')
      await phase('sailing','0')
      await fast()
      await phase('arrived','enter')
      await p.keyboard.press('Enter')
      await p.waitForSelector('#game #clock:visible')
      report.tenderClock=await p.innerText('#clock')
      const tender=voyageInfo(board,{job:1,route:'tender',elapsed:0})
      assert.ok(report.tenderClock.endsWith('/ '+clock(patrolWindow(board,1)+tender.window)))
      await p.evaluate(()=>localStorage.removeItem('options'))
      await p.setViewportSize({width:1280,height:720})
    }
    if(region===3){
      await p.click('button[data-job="1"]')
      await p.waitForSelector('#game #clock:visible')
      report.clock=await p.innerText('#clock')
      await p.screenshot({path:out+'/launch.jpg',quality:90})
      assert.ok(report.clock.endsWith('/ '+expected[1].limit),report.clock)
    }
  }
  assert.deepEqual(report.errors,[])
  report.passed=report.losses.length===0
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
