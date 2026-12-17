// BUILD=dist/Abyss.html OUT=results/report-priority node tools/report-priority.mjs
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline')
const url='http://localhost/play',key='abyss.single.1'
const raw='[95,28,532,[[0,"ocean199-2",0,"manual"]],63935589]'
const out=process.env.OUT||'results/report-priority',body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,raw,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
try{
  for(const [width,height,scale] of [[1280,720,100],[1280,720,120],[1440,900,120],[1920,1080,100]]){
    const run={width,height,scale,steps:[]}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:raw},{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=k=>p.keyboard.press(k)
    const shot=stage=>p.screenshot({path:out+'/'+width+'-'+scale+'-'+stage+'.jpg',quality:88})
    await p.goto(url)
    await p.locator('[data-act=continueBattle]').press('Enter')
    await p.waitForSelector('#map:visible')
    await press('k')
    await p.waitForSelector('#crewRecord:visible')
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    async function read(stage){
      const data=await p.evaluate(()=>{
        const q=s=>document.querySelector(s),r=e=>e.getBoundingClientRect()
        const hit=e=>{
          const b=r(e)
          return [b.top+2,b.bottom-2].every(y=>e.contains(document.elementFromPoint(b.x+b.width/2,y)))
        }
        const root=q('#watchHistory'),rows=[...root.querySelectorAll('#allLog [data-time]:not([hidden])')]
        return {time:q('#clock').innerText,paused:!!q('[data-act=pause].active'),water:q('.logDetails span').innerText,
          reading:q('#watchReading output').innerText,crew:q('#crewRecord b').innerText,
          focus:document.activeElement.id||document.activeElement.getAttribute('aria-label'),
          selected:+q('#logClock').value,orders:['heading','speed','depth'].map(id=>+q('#'+id).value),
          panel:r(q('#panel')).toJSON(),helm:r(q('#helm')).toJSON(),crewY:r(q('#crewRecord table')).y,searchY:r(q('#reportSearch')).y,sliderY:r(q('#logClock')).y,
          visible:rows.filter(hit).map(e=>e.dataset.time),highlight:rows.filter(e=>e.matches('.reviewTime')).map(e=>e.dataset.time),
          missed:['#logClock','#reportSearch','#crewRecord table','[data-prev-crew]','[data-next-crew]','#panel [data-act=close]'].filter(s=>!hit(q(s))),
          overflow:root.scrollHeight-root.clientHeight}
      })
      run.steps.push({stage,...data})
      console.log(width,scale,stage,data.selected,data.water,data.searchY,data.visible,data.missed)
      assert.ok(data.paused&&data.time==='08:52')
      assert.deepEqual(data.orders,[36,9,38])
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),raw)
      if(!baseline){
        assert.deepEqual(data.missed,[])
        assert.equal(data.overflow,0)
        assert.equal(data.sliderY,run.steps[0].sliderY)
        assert.equal(data.searchY,run.steps[0].searchY)
        assert.ok(data.searchY<data.crewY)
        if(stage==='open')assert.deepEqual(data.visible.slice(0,3),['521','450','433'])
      }
      return data
    }
    const initial=await read('open')
    await shot('open')
    assert.match(initial.water,/Water 19%/)
    let tabs=0
    while(!await p.isVisible('#reportSearch:focus')&&tabs<20){await press('Tab');tabs++}
    assert.ok(tabs<20)
    run.tabs=tabs
    await p.locator('#reportSearch').fill('08:41 Bergen')
    await press('Enter')
    const bergen=await read('bergen')
    assert.deepEqual(bergen.highlight,['521'])
    assert.equal(bergen.selected,521)
    if(!baseline&&width===1440){
      await p.setViewportSize({width:1280,height:720})
      await p.waitForFunction(()=>document.querySelector('#watchHistory').scrollHeight===document.querySelector('#watchHistory').clientHeight)
      assert.equal(await p.inputValue('#reportSearch'),'08:41 Bergen')
      assert.equal(await p.inputValue('#logClock'),'521')
      await p.setViewportSize({width,height})
      await read('restored')
    }
    await press('Escape')
    assert.equal(await p.inputValue('#reportSearch'),'')
    await p.locator('#allLog [data-time="450"]').first().click()
    const past=await read('past')
    assert.equal(past.selected,450)
    assert.match(past.water,/Water 5%/)
    await shot('past')
    await p.locator('#watchReading button').press('Enter')
    for(const direction of ['prev','next']){
      if(direction==='next')await p.locator('#allLog [data-time="450"]').first().click()
      const button=p.locator('[data-'+direction+'-crew]')
      const stamp=(await button.innerText()).match(/\d+:\d+/)[0]
      await button.press('Enter')
      const changed=await read(direction)
      assert.ok(changed.reading.includes(stamp)&&changed.crew.includes(stamp))
    }
    await press('Escape')
    await p.waitForSelector('#panel',{state:'hidden'})
    assert.equal(await p.innerText('#clock'),'08:52')
    await p.close()
  }
  assert.deepEqual(report.errors,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
