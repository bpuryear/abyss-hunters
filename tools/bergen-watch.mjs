// BUILD=dist/Abyss.html OUT=results/bergen-watch node tools/bergen-watch.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/bergen-watch'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
const key='abyss.single.1',raw='[95,28,490,[[0,"ocean199-2",0,"manual"]],1576797068]'
try{
  for(const [width,height,scale] of [[1280,720,100],[1440,900,120],[1920,1080,120]]){
    const run={width,height,scale,steps:[]}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:raw},{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const start=new Date('2026-01-01'),press=k=>p.keyboard.press(k)
    await p.clock.install({time:start})
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.locator('[data-act=continueBattle]').press('Enter')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.clock.pauseAt(new Date(+start+60000))
    const act=k=>p.locator('[data-act='+k+']:visible').press('Enter')
    const tick=ms=>p.clock.fastForward(ms)
    const patrol=()=>p.evaluate(key=>({
      clock:document.querySelector('#clock').innerText,paused:!!document.querySelector('[data-act=pause].active'),
      orders:['heading','speed','depth'].map(k=>document.getElementById(k).value),
      raw:localStorage.getItem(key)
    }),key)
    const expected='Traffic · Bergen near West exit'
    async function check(stage){
      const before=await patrol()
      assert.ok(before.paused)
      await press('k')
      await p.waitForSelector('#watchHistory')
      await press('/')
      await p.locator('#reportSearch').fill('08:41 Bergen')
      const entries=await p.locator('#allLog [data-time]:visible').evaluateAll(rows=>
        rows.map(row=>({time:+row.dataset.time,text:row.innerText})))
      const entry=run[stage]={before,entries,count:await p.innerText('#searchCount')}
      console.log(width,stage,before.clock,entry.count,entries)
      if(stage==='early')assert.deepEqual(entries,[])
      else if(!entries.length)report.losses.push([width,stage])
      else{
        assert.deepEqual(entries,[{time:521,text:expected}])
        await press('Enter')
        entry.review=await p.getAttribute('#logClock','aria-valuetext')
        assert.ok(entry.review.startsWith('08:41'))
        if(stage!=='event')assert.ok(entry.review.endsWith('patrol held at '+before.clock))
      }
      await tick(50)
      if(stage==='reload'||stage==='event')await p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:88})
      await press('Escape')
      await press('Escape')
      await p.waitForSelector('#panel',{state:'hidden'})
      assert.deepEqual(await patrol(),before)
    }
    await check('early')
    await press('n')
    for(let i=0;i<12&&!await p.locator('[data-act=pause].active').count();i++)await tick(250)
    assert.equal((await patrol()).clock,'08:41')
    await check('event')
    assert.match(await p.innerText('#hintText'),/Bergen near West exit/)
    await press('Space')
    for(let i=0;i<11;i++)await tick(1000)
    await press('Space')
    await check('later')
    await press('Escape')
    for(const k of ['saveLoad','saveBattle','replaceBattle'])await act(k)
    await p.getByText('Battle saved',{exact:true}).waitFor()
    const saved=await p.evaluate(key=>localStorage.getItem(key),key)
    assert.deepEqual(JSON.parse(saved).slice(0,4),[95,28,532,[[0,'ocean199-2',0,'manual']]])
    await p.reload()
    await tick(100)
    if(await p.isVisible('#chooseSave'))await p.locator('#chooseSave').press('Enter')
    await act('continueBattle')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await check('reload')
    assert.equal(run.reload.before.raw,saved)
    assert.equal(run.reload.before.clock,'08:52')
    assert.deepEqual(run.reload.before.orders,run.early.before.orders)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
