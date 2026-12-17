// BUILD=dist/Abyss.html OUT=results/watch-crew-focus node tools/watch-crew-focus.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const speech=process.argv.includes('--speech')
const raw='[2,0,359,[[0,"ocean",0],[352,"support",0],[359,"pump",null]],4097739365]'
const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/watch-crew-focus'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({headless:!speech,executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--force-renderer-accessibility=complete','--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
try{
  for(const [width,height,scale] of speech?[[1440,900,100]]:[[1280,720,120],[1440,900,100]]){
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'abyss.single.1',value:raw},{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const run={width,height,scale,steps:[]}
    report.runs.push(run)
    const press=k=>p.keyboard.press(k)
    await p.goto(url)
    await p.locator('[data-act=continueBattle]:visible').press('Enter')
    await p.waitForSelector('#game.patrolShell')
    const patrol=()=>p.evaluate(()=>({
      clock:document.querySelector('#clock').innerText,paused:!!document.querySelector('[data-act=pause].active'),
      orders:['heading','speed','depth'].map(k=>document.getElementById(k).value),
      journal:localStorage.getItem('abyss.single.1')
    }))
    const start=run.start=await patrol()
    assert.equal(start.journal,raw)
    assert.ok(start.paused&&start.clock==='05:59')
    await p.locator('[data-act=watchHistory]:visible').focus()
    if(speech)await p.waitForTimeout(3600)
    await press(speech?'Enter':'k')
    await p.waitForSelector('#crewRecord')
    const slider=p.locator('#logClock')
    const tabTo=async (selector,key='Tab')=>{
      for(let i=0;i<12;i++){
        if(await p.locator(selector+':focus').count())return
        await press(key)
      }
      throw Error('Tab did not reach '+selector)
    }
    for(const direction of ['prev','next']){
      const sel='[data-'+direction+'-crew]',button=p.locator(sel)
      await tabTo(sel)
      if(speech)await p.waitForTimeout(1600)
      let count=0
      while(await button.isEnabled()){
        assert.ok(++count<20)
        const label=await button.getAttribute('aria-label')
        const stamp=(await button.innerText()).match(/\d+:\d+/)[0]
        const [m,s]=stamp.split(':').map(Number)
        await press(direction==='prev'?'Enter':'Space')
        await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
        if(speech)await p.waitForTimeout(1600)
        const data=await p.evaluate(sel=>{
          const f=document.activeElement,r=f.getBoundingClientRect(),q=s=>document.querySelector(s)
          return {focus:f.id||f.getAttribute('aria-label')||f.tagName,disabled:q(sel).disabled,
            exposed:f.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),
            ring:f.matches(':focus-visible'),review:q('#logClock').getAttribute('aria-valuetext'),
            crew:q('#crewRecord b').textContent}
        },sel)
        run.steps.push({direction,label,stamp,...data})
        console.log(width,direction,stamp,data.focus,data.disabled,data.ring)
        assert.equal(await slider.inputValue(),String(60*m+s))
        assert.ok(data.review.startsWith(stamp)&&data.crew.includes(stamp))
        assert.deepEqual(await patrol(),start)
        if(!label.includes(stamp))report.losses.push([width,direction,stamp,'no time in accessible name'])
        if(!data.ring||!data.exposed||!await p.locator((data.disabled?'#logClock':sel)+':focus').count())
          report.losses.push([width,direction,stamp,'focus'])
        if(data.disabled)await p.screenshot({path:out+'/'+width+'-'+direction+'.jpg',quality:90})
      }
      if(baseline)await slider.focus()
    }
    assert.deepEqual(run.steps.map(s=>s.stamp),['05:55','05:53','04:15','05:53','05:55'])
    assert.ok(run.steps.every(s=>s.review.endsWith('patrol held at 05:59')))
    await press('/')
    await p.keyboard.type('no-such-record')
    assert.equal(await p.innerText('#searchCount'),'No matches')
    await press('Escape')
    assert.equal(await p.inputValue('#reportSearch'),'')
    await tabTo('#watchReading button','Shift+Tab')
    await press('Enter')
    assert.equal(await slider.inputValue(),'359')
    assert.ok(await p.locator('#logClock:focus-visible').count())
    await press('Escape')
    await p.waitForSelector('#panel',{state:'hidden'})
    assert.ok(await p.locator('[data-act=watchHistory]:focus-visible').count())
    assert.deepEqual(await patrol(),start)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
