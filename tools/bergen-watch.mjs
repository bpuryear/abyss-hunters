// BUILD=dist/Abyss.html OUT=results/bergen-watch node tools/bergen-watch.mjs
import assert from 'node:assert/strict'
import {createInterface} from 'node:readline/promises'
import {createHash,randomInt} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/bergen-watch'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const study=process.argv.includes('--study')
assert.ok(!(study&&baseline),'The exit study requires the Bergen report')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const input=study?createInterface({input:process.stdin,output:process.stdout}):null
const report={baseline,study,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
const key='abyss.single.1',raw='[95,28,490,[[0,"ocean199-2",0,"manual"]],1576797068]'
try{
  const sizes=study?[[1440,900,120]]:[[1280,720,100],[1440,900,120],[1920,1080,120]]
  const firstRunning=!!randomInt(2)
  for(const [width,height,scale] of sizes){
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
      if(!study)console.log(width,stage,before.clock,entry.count,entries)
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
    async function restore(){
      await p.reload()
      await tick(100)
      if(await p.isVisible('#chooseSave'))await p.locator('#chooseSave').press('Enter')
      await act('continueBattle')
      await p.waitForSelector('#game.patrolShell #map:visible')
    }
    await restore()
    await check('reload')
    assert.equal(run.reload.before.raw,saved)
    assert.equal(run.reload.before.clock,'08:52')
    assert.deepEqual(run.reload.before.orders,run.early.before.orders)
    const visibleReports=()=>p.locator('#allLog [data-time]:visible').evaluateAll(rows=>
      rows.map(row=>[row.dataset.time,row.innerText]))
    async function openReport(){
      await press('k')
      await p.waitForSelector('#watchHistory')
      const all=await visibleReports()
      assert.ok(all.length>1)
      await press('/')
      await p.locator('#reportSearch').fill('08:41 Bergen')
      assert.deepEqual(await visibleReports(),[['521',expected]])
      await press('Enter')
      assert.equal(await p.getAttribute('#logClock','aria-valuetext'),'08:41, 00:11 earlier, patrol held at 08:52')
      await tick(50)
      return all
    }
    const back=p.locator('#panel [data-act=close]')
    async function latest(){
      const all=await openReport()
      await p.locator('#watchReading button').press('Enter')
      assert.deepEqual(await visibleReports(),all)
      await tick(50)
      run.latest=await p.evaluate(()=>({
        query:document.querySelector('#reportSearch').value,
        reading:document.querySelector('#watchReading b').innerText,
        focus:document.activeElement.id,filter:document.querySelector('#searchCount').innerText,
        slider:document.querySelector('#logClock').getAttribute('aria-valuetext')
      }))
      assert.deepEqual(run.latest,{query:'',reading:'Now 08:52',focus:'logClock',filter:'Newest first',slider:'08:52, current'})
      await p.screenshot({path:out+'/'+width+'-latest.jpg',quality:88})
      await back.press('Enter')
      await tick(250)
      assert.ok(!await p.isVisible('#panel[open]'))
      assert.deepEqual(await patrol(),run.reload.before)
    }
    async function exitTrial(running,id,pointer=false){
      await restore()
      assert.deepEqual(await patrol(),run.reload.before)
      if(running){
        await press('Space')
        for(let i=0;i<5;i++)await press('t')
      }
      const before=await patrol()
      assert.deepEqual(before,{...run.reload.before,paused:!running})
      const all=await openReport()
      const trial={id,via:pointer?'Back':'Escape',label:await back.innerText()}
      assert.ok(await back.evaluate(el=>{
        const r=el.getBoundingClientRect()
        return el.scrollWidth<=el.clientWidth&&el.scrollHeight<=el.clientHeight&&
          [r.left+6,r.right-6].every(x=>[r.top+6,r.bottom-6].every(y=>el.contains(document.elementFromPoint(x,y))))
      }),'Back must fit and be reachable')
      run.trials.push(trial)
      assert.equal(trial.label,'Back to 08:52 · '+(running?'Resume at 32×':'Stay paused'))
      if(pointer){
        const box=await back.boundingBox()
        await p.mouse.click(box.x+box.width/2,box.y+box.height/2)
      }else{
        const path=out+'/'+width+'-'+id+'.jpg'
        await p.screenshot({path,quality:90})
        if(input){
          console.log('Show only '+path)
          console.log('What time does the report describe? What time is the boat at? Will it move on leaving Watch? What patrol time do you expect a quarter second later, and why?')
          trial.prediction=await input.question('Prediction > ')
          assert.ok(trial.prediction.trim())
        }
        await press('Escape')
        await tick(500)
        assert.ok(await p.isVisible('#panel[open] #watchHistory'))
        assert.equal(await p.inputValue('#reportSearch'),'')
        assert.deepEqual(await visibleReports(),all)
        assert.ok(await p.locator('#reportSearch:focus').count())
        assert.equal(await p.inputValue('#logClock'),'521')
        trial.cleared=await patrol()
        assert.deepEqual(trial.cleared,before)
        await press('Escape')
      }
      await p.waitForSelector('#panel',{state:'hidden'})
      trial.exit=await patrol()
      assert.deepEqual(trial.exit,before)
      await tick(250)
      trial.after=await patrol()
      assert.deepEqual(trial.after,{...before,clock:running?'09:00':'08:52'})
    }
    if(!baseline){
      assert.equal(JSON.parse(saved).at(-1),63935589)
      await latest()
      run.trials=[]
      const running=report.runs.length%2?firstRunning:!firstRunning
      await exitTrial(running,'A')
      await exitTrial(!running,'B')
      if(!study){
        await exitTrial(!running,'C',true)
        await exitTrial(running,'D',true)
      }
    }
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  input?.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
