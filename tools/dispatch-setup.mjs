// BUILD=/tmp/dispatch-old.html OUT=/tmp/ds-old node tools/dispatch-setup.mjs --baseline
// OUT=/tmp/ds-one node tools/dispatch-setup.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/dispatch-setup'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
try{
  for(const [width,height,scale] of [[960,600,120],[1280,720,100]]){
    const run={width,height,scale}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=k=>p.keyboard.press(k),shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:90})
    const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    const dispatch=p.locator('#dispatchDesk'),start=p.locator('#dispatchStart')
    const seed=id=>'[data-seed="'+id+'"]',repair='[data-course=repair]'
    async function tab(selector,key='Tab'){
      for(let n=0;n<=16;n++){
        if(await p.locator(selector+':focus-visible').count())return
        await press(key)
      }
      assert.fail('Keyboard did not reach '+selector)
    }
    async function enter(selector){
      await tab(selector)
      await press('Enter')
    }
    async function capture(stage){
      const data=run[stage]=await p.locator('#panel').evaluate(panel=>{
        const f=document.activeElement,q=sel=>panel.querySelector(sel)
        const label=el=>el.id||el.dataset.course||el.dataset.seed||el.dataset.act||el.tagName
        const clipped=[...panel.querySelectorAll('button,input')].filter(el=>{
          const r=el.getBoundingClientRect()
          if(!el.checkVisibility())return false
          const x=r.x+r.width/2
          return r.x<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight||
            ![r.top+2,r.bottom-2].every(y=>el.contains(document.elementFromPoint(x,y)))||
            el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1
        }).map(label)
        function gaps(selector){
          const rects=Array.from(panel.querySelectorAll(selector),el=>{
            const range=document.createRange()
            range.selectNodeContents(el)
            return range.getBoundingClientRect()
          })
          return rects.slice(1).map((r,i)=>Math.round(r.left-rects[i].right))
        }
        return {seedNumber:/#\s*\d+/.test(q('#dispatchDesk')?.innerText??''),scaleGaps:gaps('#dispatchPlot .scale span'),legendGaps:gaps('#dispatchPlot .legend span'),
          focus:label(f),ring:f.matches(':focus-visible'),clipped,
          overflow:[panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight],
          seed:q('[data-seed][aria-pressed=true]')?.dataset.seed,time:q('#dispatchAt')?.value,
          selected:[...panel.querySelectorAll('[data-course][aria-pressed=true]')].map(el=>el.dataset.course),
          disabled:q('#dispatchStart')?.disabled,preview:q('#dispatchPreview')?.innerText,
          duration:q('#dispatchDuration')?.innerText}
      })
      if(data.seedNumber)report.losses.push(width+' '+stage+' visible seed number')
      if(data.clipped.length||data.overflow.some(v=>v>1))
        report.losses.push(width+' '+stage+' overflow '+data.overflow+' clipped '+data.clipped)
      if([...data.scaleGaps,...data.legendGaps].some(gap=>gap<2))report.losses.push(width+' '+stage+' touching labels')
      await shot(stage)
      return data
    }
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const before=await storage()
    if(baseline&&!await p.isVisible('#training'))await p.locator('#newPatrol').press('Enter')
    await enter('#training')
    await enter('#trainingChoices [data-act=dispatchDrill]')
    await dispatch.waitFor()
    const opening=await capture('opening')
    console.log(width,opening)
    if(!opening.disabled)report.losses.push(width+' no disabled Start')
    for(const action of ['Escape','close']){
      if(action==='Escape')await press('Escape')
      else if(await p.locator('#panel [data-act=close]').isVisible())await enter('#panel [data-act=close]')
      else{
        report.losses.push(width+' no Close to Training')
        continue
      }
      await p.waitForSelector('#panel',{state:'hidden'})
      assert.ok(await p.locator('#trainingChoices [data-act=dispatchDrill]:focus-visible').count())
      await shot(action)
      await press('Enter')
      await dispatch.waitFor()
    }
    await enter('#panel [data-act=pilotDesk]')
    await p.waitForSelector('#pilotDesk')
    const pilot=await capture('pilot')
    if(pilot.focus!=='dispatchDrill'||!pilot.ring)report.losses.push(width+' Pilot transfer Back missing focus')
    await enter('#pilotDesk [data-act=dispatchDrill]')
    await dispatch.waitFor()
    await capture('returned')
    await enter(seed(60))
    await tab('#dispatchAt')
    await press('End')
    const recall=await capture('recall')
    assert.equal(recall.seed,'60')
    assert.equal(recall.time,'120')
    await enter(repair)
    if(!baseline){
      const chosen=await capture('chosen')
      console.log(width,chosen)
      assert.deepEqual(chosen.selected,['repair'])
      assert.ok(!chosen.disabled&&chosen.ring&&chosen.focus==='repair')
      assert.equal(chosen.duration,'20:00')
      assert.match(chosen.preview,/02:00.*Repair hull.*Pass.*03:00/i)
      assert.match(await p.locator(repair).getAttribute('aria-label'),/1,092 m/)
      await tab('#dispatchAt','Shift+Tab')
      await press('ArrowLeft')
      const changed=await capture('timeChanged')
      assert.equal(changed.time,'119')
      assert.ok(changed.disabled&&!changed.selected.length)
      await press('End')
      await enter(repair)
      assert.ok(await start.isEnabled())
      await enter(seed(45))
      const switched=await capture('seedChanged')
      assert.ok(switched.disabled&&!switched.selected.length)
      assert.equal(switched.seed,'45')
      await enter(seed(60))
      await tab('#dispatchAt')
      await press('End')
      assert.ok(await start.isDisabled())
      await enter(repair)
      await tab('#dispatchStart')
      await capture('ready')
      assert.deepEqual(await storage(),before)
      await press('Enter')
    }
    await p.waitForSelector('#game [data-act=pause].active')
    run.launch=await p.evaluate(()=>({time:document.querySelector('#clock').innerText,
      task:document.querySelector('#patrolTaskNow').innerText,
      speed:document.querySelector('#speed').value,focus:document.activeElement.dataset.act,
      exterior:document.querySelector('#game').classList.contains('exterior')}))
    await shot('launch')
    console.log(width,run.launch)
    assert.ok(run.launch.time.startsWith('02:00')&&!run.launch.exterior)
    assert.equal(run.launch.speed,'0')
    assert.match(run.launch.task,/Recall.*03:00.*1092 m.*Pass/s)
    assert.equal(run.launch.focus,'external')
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
