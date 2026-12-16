// BUILD=dist/Abyss.html OUT=results/late-watch-chart node tools/late-watch-chart.mjs
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline')
const url='http://localhost/play',key='abyss.single.1'
const {fixture}=JSON.parse(await readFile(new URL('../docs/evidence/watch-search/earlier.json',import.meta.url)))
const out=process.env.OUT||'results/late-watch-chart',body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const hash=data=>createHash('sha256').update(data).digest('hex')
const report={baseline,sha256:hash(body),browser:browser.version(),runs:[],errors:[],losses:[]}
try{
  for(const [width,height,scale] of [[1280,720,100],[1440,900,120]]){
    const run={width,height,scale}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:fixture},{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=k=>p.keyboard.press(k)
    const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:87})
    const chart=async()=>{
      await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
      return hash(await p.evaluate(()=>document.querySelector('#map').toDataURL()))
    }
    const read=()=>p.evaluate(()=>{
      const q=s=>document.querySelector(s),f=document.activeElement
      return {clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
        orders:['heading','speed','depth'].map(k=>+q('#'+k).value),focus:f.id||f.dataset.act||f.getAttribute('aria-label'),
        count:q('dialog[open] #searchCount')?.innerText,review:q('dialog[open] #watchReading output b')?.innerText,visible:q('dialog[open] #allLog')?.innerText}
    })
    await p.goto(url)
    await p.locator('[data-act=continueBattle]').press('Enter')
    await p.waitForSelector('#map:visible')
    await p.locator('#speedEdit').press('Enter')
    await press('ArrowRight')
    await press('Escape')
    await p.focus('[data-act=rate]:visible')
    await press('Tab')
    run.initial=await chart()
    await press('=')
    await press('ArrowRight')
    run.before=await read()
    run.panned=await chart()
    assert.notEqual(run.initial,run.panned)
    assert.equal(run.before.focus,'map')
    assert.deepEqual(run.before.orders,[36,1,38])
    assert.ok(run.before.clock.startsWith('119:59')&&run.before.paused)
    await press('v')
    await p.waitForSelector('#game.exterior #sea:visible')
    await press('k')
    await press('/')
    const search=p.locator('#reportSearch')
    await search.fill('27:15 Puffin')
    await press('Enter')
    run.match=await read()
    console.log(width,run.match)
    if(run.match.review!=='Review 27:15'||!run.match.visible.includes('delayed cargo'))report.losses.push(width+' missing revision')
    await shot('search')
    await press('Escape')
    assert.equal(await search.inputValue(),'')
    assert.equal(await p.locator('#allLog [data-time]').count(),baseline?32:33)
    if(!baseline){
      // 32 retained reports plus one public approach and one linked revision.
      assert.equal(run.match.count,'1 of 34')
      await search.fill('07:56 Bergen')
      const approach=p.locator('#allLog [data-time]:visible')
      assert.equal(await approach.count(),1)
      assert.equal(await approach.getAttribute('data-time'),'476')
      assert.equal(await approach.innerText(),'Traffic · Bergen near West exit')
      await search.fill('27:15 Puffin')
      assert.match(run.match.focus,/^Review 27:15 Puffin/)
      await search.fill('27:15 delivered')
      assert.equal(await p.innerText('#searchCount'),'No matches')
      await search.fill('delayed cargo')
      await p.locator('#allLog [data-time="1635"]').click()
      assert.equal(await p.inputValue('#logClock'),'1635')
      await p.locator('#watchReading button').click()
      assert.equal(await p.inputValue('#logClock'),'7199')
      assert.equal(await p.locator('#allLog [data-time]').count(),33)
      await search.fill('Puffin')
      const times=await p.locator('#allLog [data-time]:visible').evaluateAll(rows=>rows.map(row=>+row.dataset.time))
      assert.deepEqual(times,[...times].sort((a,b)=>b-a))
      assert.equal(times.filter(t=>t===1635).length,1)
      assert.ok(times.includes(3436))
      assert.ok(await p.locator('#allLog details.earlierChange').isHidden())
      run.puffin=times
    }
    await search.fill('Cargo delivered')
    await press('Enter')
    run.delivery=await read()
    assert.equal(run.delivery.review,'Review 57:16')
    await press('Escape')
    await press('Escape')
    await press('v')
    await p.waitForSelector('#map:visible')
    run.returned=await chart()
    run.after=await read()
    console.log(width,run.after,run.panned===run.returned)
    await shot('return')
    assert.deepEqual(run.before,run.after)
    assert.equal(run.panned,run.returned)
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),fixture)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
