// BUILD=/tmp/single-before.html OUT=/tmp/single-old node tools/single-debrief.mjs --baseline
// OUT=/tmp/single-new node tools/single-debrief.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'
import {clock} from '../operations.js'
import {step} from '../sim.js'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/single-debrief'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const viewport={width:960,height:600},key='abyss.single.1'
// Archived core109 crew drill, then the chart-names Long patrol with no
// further orders until the second before timeout. Both are game journals.
const cases={
  crew:'[1,1,260,[[0,"plan",0],[179,"support",0],[183,"support",2]],2096110399]',
  long:'[103,7,7199,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],1982387262]'
}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
try{
  for(const [name,raw] of Object.entries(cases)){
    const {state}=decodeBattle(raw),start=state.time
    step(state)
    assert.equal(state.result,'loss')
    const run={name,raw,from:clock(start),end:clock(state.time)}
    report.runs.push(run)
    const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:raw},{name:'options',value:JSON.stringify({scale:120})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=k=>p.keyboard.press(k)
    const shot=stage=>p.screenshot({path:out+'/'+name+'-'+stage+'.jpg',quality:90})
    const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    const slider=p.locator('#reviewTime'),retry=p.locator('#retryMoment')
    const layout=()=>p.locator('#panel').evaluate(panel=>{
      const bounds=panel.getBoundingClientRect(),button=panel.querySelector('#retryMoment')
      const title=panel.querySelector('h2').getBoundingClientRect(),r=button.getBoundingClientRect()
      return {overflow:[panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight],
        scrollTop:panel.scrollTop,titleTop:title.top-bounds.top,retryBottom:bounds.bottom-r.bottom,
        focus:document.activeElement.id}
    })
    const summary=p.locator('details#singleReview > summary')
    async function tabTo(target,back=false){
      for(let count=0;count<=100;count++){
        if(await target.evaluate(el=>el===document.activeElement))return count
        await press(back?'Shift+Tab':'Tab')
      }
      assert.fail('Could not focus '+target)
    }
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const before=await storage()
    assert.equal(before[key],raw)
    await p.locator('#home [data-act=continueBattle]').press('Enter')
    await p.waitForSelector('#game [data-act=pause].active')
    assert.ok((await p.innerText('#clock')).startsWith(run.from))
    await press('Space')
    await p.waitForSelector('#panel[open] #reason:visible')
    run.dialog=await p.locator('#panel').evaluate(panel=>{
      const q=sel=>panel.querySelector(sel),f=document.activeElement
      const summary=q('#singleReview > summary')
      const controls=[...panel.querySelectorAll('button,summary')].filter(el=>el.checkVisibility())
      const clipped=controls.filter(el=>{
        if(el.closest('#reviewLog'))return false
        const r=el.getBoundingClientRect()
        return r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      }).map(el=>el.id||el.dataset.act||el.innerText)
      return {screen:panel.dataset.screen,title:q('h2').innerText,focus:f.id||f.dataset.act||f.tagName,
        reason:q('#reason').innerText,summary:summary?.innerText,closed:summary&&!summary.parentElement.open,
        actions:controls.map(el=>el.id||el.dataset.act||el.tagName),clipped,
        overflow:[panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight]}
    })
    await shot('result')
    console.log(name,run.dialog)
    assert.deepEqual(await storage(),before)
    const d=run.dialog
    if(!d.closed||d.focus!=='panelTitle'||d.clipped.length||d.overflow.some(n=>n>1))
      report.losses.push(name+' missing folded review, neutral focus or initial fit')
    if(!baseline){
      assert.equal(d.screen,'singleResult')
      assert.match(d.summary,/review/i)
      assert.ok(d.reason)
      run.tabsToReview=await tabTo(summary)
      await press('Enter')
    }
    await slider.waitFor({state:'visible'})
    await p.waitForSelector('#reviewChart svg:visible')
    assert.equal(await slider.inputValue(),String(state.time))
    assert.ok(await retry.isDisabled())
    run.expanded=await layout()
    await shot('review')
    run.tabsToTime=await tabTo(slider)
    await press('ArrowLeft')
    assert.equal(await slider.inputValue(),String(start))
    assert.equal(await slider.getAttribute('aria-valuetext'),run.from)
    assert.ok(await retry.isEnabled())
    run.retryLabel=await retry.innerText()
    assert.ok(run.retryLabel.includes(run.from))
    if(!baseline){
      await press('Escape')
      await slider.waitFor({state:'hidden'})
      assert.ok(await summary.evaluate(el=>document.activeElement===el))
      await press('Enter')
      await slider.waitFor({state:'visible'})
      await p.waitForSelector('#reviewChart svg:visible')
      assert.equal(await slider.inputValue(),String(start))
      assert.ok(await retry.isEnabled())
      run.reopened=await slider.getAttribute('aria-valuetext')
      await tabTo(slider)
    }
    run.tabsToRetry=await tabTo(retry,await retry.evaluate(el=>!!(el.compareDocumentPosition(document.querySelector('#reviewTime'))&Node.DOCUMENT_POSITION_FOLLOWING)))
    run.selected=await layout()
    if(run.expanded.overflow.some(n=>n>1)||run.selected.titleTop<0||run.selected.retryBottom<5)
      report.losses.push(name+' expanded review clips title or retry focus ring')
    console.log(name,run.expanded,run.selected)
    await shot('selection')
    await press('Enter')
    await p.waitForSelector('#panel',{state:'hidden'})
    run.returned=await p.evaluate(()=>({clock:document.querySelector('#clock').innerText,
      paused:!!document.querySelector('[data-act=pause].active'),chart:!document.querySelector('#game').classList.contains('exterior')}))
    await shot('retry')
    assert.ok(run.returned.paused&&run.returned.chart&&run.returned.clock.startsWith(run.from))
    assert.deepEqual(await storage(),before)
    // The retry is exactly one second before loss. Revisit the same result
    // and take Restart separately to check that it starts from the beginning.
    await press('Space')
    await p.waitForSelector('#panel[open] #reason:visible')
    assert.equal(await p.innerText('#reason'),d.reason)
    const replay=p.locator('#panel [data-act=replay]')
    run.tabsToRestart=await tabTo(replay)
    await p.evaluate(()=>{
      const clock=document.querySelector('#clock')
      const observer=new MutationObserver(()=>{
        if(!document.querySelector('#panel').open){
          window.firstRestartClock=clock.innerText
          observer.disconnect()
        }
      })
      observer.observe(clock,{subtree:true,childList:true,characterData:true})
    })
    await press('Enter')
    await p.waitForSelector('#panel',{state:'hidden'})
    run.restart=await p.evaluate(()=>window.firstRestartClock)
    assert.match(run.restart,/^00:00/)
    await shot('restart')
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
