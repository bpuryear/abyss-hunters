// BUILD=dist/Abyss.html OUT=results/watch-depth node tools/watch-depth.mjs
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline')
const url='http://localhost/play',key='abyss.single.1'
const raw='[95,28,532,[[0,"ocean199-2",0,"manual"]],63935589]'
const out=process.env.OUT||'results/watch-depth',body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,raw,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
try{
  for(const [width,height,scale] of [[1280,720,100],[1440,900,120]]){
    const run={width,height,scale,steps:[]}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:raw},{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    const press=k=>p.keyboard.press(k),tick=ms=>p.clock.fastForward(ms)
    const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:88})
    async function restore(){
      if(await p.isVisible('#chooseSave'))await p.locator('#chooseSave').press('Enter')
      await p.locator('[data-act=continueBattle]').press('Enter')
      await p.waitForSelector('#game.patrolShell #map:visible')
      await tick(50)
    }
    async function setDepth(value){
      await p.locator('#depthEdit').press('Enter')
      const current=+await p.inputValue('#depth')
      for(let i=0;i<Math.abs(value-current);i++)await press(value>current?'ArrowRight':'ArrowLeft')
      await press('Escape')
      assert.equal(+await p.inputValue('#depth'),value)
    }
    async function check(stage,value,stamp='Now 08:52'){
      const row=await p.evaluate(()=>{
        const q=s=>document.querySelector(s)
        return {time:q('#clock').innerText,helm:+q('#depth').value,paused:!!q('[data-act=pause].active'),
          text:q('#watchReading output').innerText,graph:q('#depthRecord svg').ariaLabel,
          focus:document.activeElement.id,marks:q('.logMarks').innerText,query:q('#reportSearch').value,
          reports:q('#allLog').children.length,slider:q('#logClock').getAttribute('aria-valuetext')}
      })
      run.steps.push({stage,...row})
      console.log(width,stage,row.text.replaceAll('\n',' '),row.marks.replaceAll('\n',' '))
      assert.ok(row.paused)
      assert.equal(row.time,stage==='sample'?'08:53':'08:52')
      assert.ok(row.text.includes(stamp))
      const pending=value!==38&&stamp==='Now 08:52'
      const sampled=stage==='sample'?80:38
      assert.ok(row.text.includes(!baseline&&pending?'Pending '+value+' m':'Ordered '+sampled+' m'))
      assert.equal(row.text.includes('Pending'),!baseline&&pending)
      assert.equal(row.helm,value)
      assert.ok(row.text.includes('Actual '+(stage==='sample'?39:38)+' m'))
      if(!baseline){
        assert.match(row.graph,/sampled/i)
        assert.equal(row.slider.includes('Pending'),pending)
        if(stage==='sample')assert.match(row.marks,/Not yet reached/)
        else assert.equal(await p.locator('.logMarks button:visible').count(),1)
      }
      assert.ok(row.graph.includes('Ordered depth '+sampled+' m'))
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),raw)
      if(stage==='latest'){
        assert.equal(row.query,'')
        assert.equal(row.focus,'logClock')
      }
      if(stage!=='sample')assert.equal(row.reports,run.steps[0].reports)
    }
    await restore()
    for(const value of [38,59,80,38,80]){
      if(+await p.inputValue('#depth')!==value)await setDepth(value)
      await press('k')
      await p.waitForSelector('#watchHistory:visible')
      await check('depth-'+value,value)
      if(value===59){
        await shot('pending')
        await press('/')
        await p.locator('#reportSearch').fill('08:41 Bergen')
        await press('Enter')
        await check('earlier',value,'Review 08:41')
        await shot('earlier')
        await p.locator('#watchReading button').press('Enter')
        await check('latest',value)
        await p.locator('[data-log-size]').press('Enter')
        if(!baseline)assert.equal(await p.isVisible('[data-log-edge]'),false)
        await p.locator('[data-log-size]').press('Enter')
        assert.ok(await p.isVisible('[data-log-edge]'))
      }
      await press('Escape')
      await p.waitForSelector('#panel',{state:'hidden'})
    }
    await press('Space')
    await tick(1000)
    await press('Space')
    await press('k')
    await check('sample',80,'Now 08:53')
    await shot('sample')
    await p.reload()
    await tick(100)
    await restore()
    await press('k')
    await check('reload',38)
    await p.close()
  }
  // A v9 journal from depth106.test.js has two distinct destinations.
  const archived='[9,1987,180,[[0,"berth",1,"auto"],[0,"depth",70],[60,"depth",25],[60,"speed",0]],2178460120]'
  const page=await browser.newPage({viewport:{width:1440,height:900},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:key,value:archived}]}
  ]}})
  page.on('pageerror',e=>report.errors.push(e.message))
  await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await page.goto(url)
  await page.locator('[data-act=continueBattle]').press('Enter')
  await page.waitForSelector('#map:visible')
  await page.keyboard.press('k')
  await page.waitForSelector('#watchHistory')
  report.jumps=await page.locator('.logMarks button:visible').allTextContents()
  assert.deepEqual(report.jumps,['First sample 01:01','Reached 01:45'])
  for(const [mark,time] of [['first','61'],['end','105']]){
    await page.locator('[data-'+mark+']').press('Enter')
    assert.equal(await page.inputValue('#logClock'),time)
  }
  await page.keyboard.press('Escape')
  await page.waitForSelector('#panel',{state:'hidden'})
  await page.keyboard.press('Space')
  await page.keyboard.press('k')
  const back=page.locator('#panel[open] [data-act=close]')
  report.beforeHide=await back.innerText()
  assert.match(report.beforeHide,/Resume at 1×/)
  // Exercise the hidden-document handler without relying on headless tab scheduling.
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,value:true})
    document.dispatchEvent(new Event('visibilitychange'))
    delete document.hidden
  })
  report.afterHide=await back.innerText()
  if(!baseline)assert.equal(report.afterHide,report.beforeHide.replace('Resume at 1×','Stay paused'))
  await back.press('Enter')
  assert.ok(await page.isVisible('[data-act=pause].active'))
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),archived)
  assert.deepEqual(report.errors,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
