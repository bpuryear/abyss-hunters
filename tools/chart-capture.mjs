// BUILD=dist/Abyss.html OUT=results/chart-capture node tools/chart-capture.mjs
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {observe} from './chart-ink.mjs'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/chart-capture',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],losses:[],errors:[]}
try{
  for(const [width,height,scale] of [[960,540,120],[1280,720,100]])for(const [mode,raw] of [
    ['manual','[103,1987,18,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"depth",220]],1189939941]'],
    ['waypoint','[22,7,1,[[0,"ocean160",0,"auto"],[0,"waypoint",[200,350,"stop"]]],3439210216]']
  ]){
    const run={width,height,scale,mode,raw,steps:{}}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'abyss.single.1',value:raw},{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    const now=new Date('2026-01-01')
    await p.clock.install({time:now})
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.addInitScript(observe)
    await p.addInitScript(()=>document.addEventListener('pointerdown',e=>{window.lastPointer=e.pointerId},true))
    await p.goto(url)
    await p.clock.pauseAt(new Date(+now+60000))
    await p.locator('[data-act=continueBattle]').press('Enter')
    const tick=()=>p.clock.fastForward(100),press=k=>p.keyboard.press(k)
    await tick()
    const [x,y]=[Math.round(width*.78),Math.round(height*.56)]
    async function read(){
      return p.evaluate(()=>{
        const q=s=>document.querySelector(s),f=document.activeElement
        return {clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),focus:f.id||f.dataset.act||f.tagName,
          orders:['heading','speed','depth'].map(id=>+q('#'+id).value),screen:q('dialog[open]')?.dataset.screen||'',
          profile:!q('#depthAhead').hidden,ring:window.chartInk.rings[0],captured:q('#map').hasPointerCapture(window.lastPointer||1)}
      })
    }
    const start=run.start=await read()
    assert.ok(start.paused&&start.ring)
    const shot=name=>p.screenshot({path:out+'/'+width+'-'+mode+'-'+name+'.jpg',quality:86})
    async function hold(name,keys){
      await p.mouse.move(x,y)
      await p.mouse.down()
      assert.ok((await read()).captured,name)
      for(const key of keys){
        await press(key)
        if(key==='k')assert.ok(await p.isVisible('#watchHistory'))
      }
      await tick()
      const during=await read()
      await p.mouse.up()
      await tick()
      const after=await read()
      run.steps[name]={during,after}
      if(during.captured)report.losses.push(width+' '+name+' retained capture')
      if(after.screen!==during.screen||after.orders[0]!==start.orders[0])report.losses.push(width+' '+name+' release changed action')
      if(name!=='watchBack')await shot(name)
      assert.equal(after.clock,start.clock)
      assert.equal(after.paused,name!=='resume')
      if(after.screen)await press('Escape')
      if(after.profile)await press('y')
      await tick()
    }
    if(mode==='waypoint'){
      await p.locator('#stationsToggle').press('Enter')
      await p.getByRole('button',{name:'Chart tools'}).press('Enter')
      await p.locator('[data-act=waypoint]:visible').press('Enter')
      assert.match(await p.innerText('#hintText'),/W1|waypoint/i)
      await hold('cancel',['Escape'])
    }else{
      await hold('forecast',['y'])
      assert.ok(run.steps.forecast.during.profile)
      await press('y')
      await tick()
      assert.ok((await read()).profile)
      await hold('closeForecast',['y'])
      assert.ok(!run.steps.closeForecast.during.profile)
      await hold('watch',['k'])
      await hold('watchBack',['k','Escape'])
      await hold('resume',['Space'])
    }
    if(!baseline){
      for(const {after} of Object.values(run.steps)){
        assert.deepEqual(after.orders,start.orders)
        assert.deepEqual(after.ring,start.ring)
      }
      await p.mouse.move(x,y)
      await p.mouse.down()
      await p.mouse.move(x-65,y)
      await p.mouse.up()
      await tick()
      const drag=run.drag=await read()
      assert.ok(Math.abs(drag.ring[0]-start.ring[0]+65)<1)
      assert.deepEqual(drag.orders,start.orders)
      await p.mouse.click(x,y)
      await tick()
      const fresh=run.fresh=await read()
      if(mode==='waypoint')assert.equal(fresh.screen,'reviewHeading')
      else assert.notEqual(fresh.orders[0],start.orders[0])
    }
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),raw)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=!report.losses.length
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
