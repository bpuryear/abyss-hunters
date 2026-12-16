// BUILD=/tmp/coastal-before.html OUT=/tmp/coastal-old node tools/coastal-drill.mjs --baseline
// OUT=/tmp/coastal-new node tools/coastal-drill.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/coastal-drill'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
try{
  for(const [width,height,scale] of [[960,600,120],[1280,720,100]]){
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const run={width,height,scale}
    report.runs.push(run)
    const shot=name=>p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:90})
    const press=k=>p.keyboard.press(k),act=id=>p.locator('#game [data-act='+id+']:visible')
    const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    const desk=p.locator('#patrolDesk')
    const closeDesk=async()=>{if(await desk.isVisible())await press('Escape')}
    async function inspect(stage){
      const data=run[stage]=await p.evaluate(()=>{
        const q=sel=>document.querySelector(sel),clock=q('#clock'),task=q('#patrolTaskNow')
        const text=document.createRange()
        text.selectNodeContents(clock)
        const lines=[...text.getClientRects()]
        return {time:clock.innerText,readable:lines.length>0&&lines.every(r=>r.top>=0&&r.bottom<=innerHeight&&
          clock.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))),
          paused:!!q('[data-act=pause].active'),sea:q('#game').classList.contains('exterior'),
          orders:['heading','speed','depth'].map(k=>q('#'+k).value),mode:q('#helmMode').textContent,
          task:task.checkVisibility()?task.innerText:'',next:q('#nextChange').innerText}
      })
      if(stage!=='live'){
        assert.ok(data.paused)
        assert.equal(data.time,run.paused.time)
        assert.ok(!await p.locator('#panel').isVisible())
      }
      console.log(width,stage,data.time,data.mode,data.next)
      if(!data.readable||!data.task.includes('05:30'))report.losses.push(width+' '+stage+': unreadable clock or no task deadline')
      await shot(stage)
      return data
    }
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const before=await storage()
    if(baseline&&!await p.isVisible('#training'))await p.locator('#newPatrol').press('Enter')
    for(const sel of ['#training','[data-act=single]'])await p.locator(sel+':visible').press('Enter')
    await p.waitForSelector('#game.exterior')
    const live=await inspect('live')
    assert.ok(!live.paused&&live.sea)
    await p.waitForFunction(time=>document.querySelector('#clock').innerText!==time,live.time)
    await press('Space')
    const paused=await inspect('paused')
    assert.notEqual(paused.time,live.time)
    await press('v')
    await p.waitForSelector('#game:not(.exterior)')
    const chart=await inspect('chart')
    assert.deepEqual(chart.orders,paused.orders)
    assert.match(chart.mode,/Manual/)
    if(!baseline){
      await p.click('#patrolTaskNow')
      await act('brief').click()
      await p.getByText('Routes and timing',{exact:true}).click()
      run.routes=await p.innerText('#panel')
      assert.match(run.routes,/Add waypoint sets W1 immediately/)
      assert.doesNotMatch(run.routes,/Brake at W1|regional overview/)
      await press('Escape')
      await closeDesk()
    }
    async function tools(){
      if(baseline)return
      await closeDesk()
      await p.click('#stationsToggle')
      await desk.getByText('Chart tools',{exact:true}).click()
    }
    async function plot(){
      await tools()
      await act('waypoint').click()
      assert.match(await p.innerText('#hintText'),/Click to set W1/)
    }
    await plot()
    await shot('plot')
    await press('Escape')
    const cancel=await inspect('cancel')
    assert.deepEqual(cancel.orders,chart.orders)
    assert.equal(cancel.mode,chart.mode)
    await plot()
    const map=await p.locator('#map').boundingBox()
    await p.mouse.click(map.x+map.width*.28,map.y+map.height*.43)
    const via=await inspect('w1')
    assert.match(via.mode,/Auto · W1/)
    assert.deepEqual(via.orders.slice(1),['16',chart.orders[2]])
    await press('v')
    await p.waitForSelector('#game.exterior')
    const sea=await inspect('w1-sea')
    assert.deepEqual(sea.orders,via.orders)
    assert.equal(sea.mode,via.mode)
    await press('v')
    await p.waitForSelector('#game:not(.exterior)')
    await tools()
    await shot('tools')
    await act('direct').press('Enter')
    await shot('direct-focus')
    run.directFocus=await p.evaluate(()=>{
      const f=document.activeElement,desk=document.querySelector('#patrolDesk')
      return {desk:!desk.hidden,focus:f.id||f.dataset.act||f.tagName,
        visible:f!==document.body&&f.checkVisibility()&&f.matches(':focus-visible')}
    })
    console.log(width,run.directFocus)
    if(!run.directFocus.visible)report.losses.push(width+' Direct lost keyboard focus')
    if(!baseline)assert.deepEqual(run.directFocus,{desk:false,focus:'stationsToggle',visible:true})
    await closeDesk()
    const direct=await inspect('direct')
    assert.match(direct.mode,/Auto · East exit/)
    assert.deepEqual(direct.orders.slice(1),via.orders.slice(1))
    assert.notEqual(direct.orders[0],via.orders[0])
    for(const mode of ['Manual','Auto']){
      if(!baseline)await p.click('#patrolTaskNow')
      const guide=await act('guide').isVisible()?act('guide'):act('course')
      if(mode==='Manual')await shot('orders')
      await guide.click()
      await closeDesk()
      const now=await inspect(mode)
      assert.ok(now.mode.includes(mode))
      assert.deepEqual(now.orders,direct.orders)
    }
    if(!baseline)await p.click('#patrolTaskNow')
    await act('changeLane').press('Enter')
    await shot('switch-focus')
    await closeDesk()
    const west=await inspect('west')
    assert.match(west.mode,/West exit/)
    assert.deepEqual(west.orders.slice(1),direct.orders.slice(1))
    assert.deepEqual(await storage(),before)
    run.storageUnchanged=true
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=!report.losses.length
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
