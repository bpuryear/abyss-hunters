// BUILD=dist/Abyss.html OUT=results/crew-warning node tools/crew-warning.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/crew-warning'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
try{
  for(const [width,height,scale] of [[1440,900,120],[1280,720,100]])for(const late of [false,true]){
    const run={width,height,scale,late}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    const press=k=>p.keyboard.press(k),tick=()=>p.clock.fastForward(1000)
    const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    const clock=()=>p.innerText('#clock')
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const before=await storage()
    if(baseline&&!await p.isVisible('#training'))await p.locator('#newPatrol').press('Enter')
    for(const sel of ['#training','[data-act=crewDrill]'])await p.locator(sel+':visible').press('Enter')
    await p.waitForSelector('#damageSheet[data-deck=support][data-ready=true]')
    await press('Escape')
    await p.clock.pauseAt(new Date(+start+60000))
    if(late){
      await press('Space')
      for(let i=0;i<11;i++)await tick()
      await press('Space')
    }
    const expected=late?'03:14':'03:03',water=late?'Water 22% rising · Breach fatal':'Water 17% rising'
    assert.equal(await clock(),expected)
    const orders=()=>p.evaluate(()=>['heading','speed','depth'].map(id=>document.getElementById(id).value))
    const original=await orders()
    const skip=p.locator('#crewCall [data-act=declinePatch]')
    await skip.press(late?'Space':'Enter')
    assert.ok(await p.locator('#stationsToggle:focus').count())
    for(const view of ['chart','exterior']){
      if(view==='exterior'){
        await press('v')
        await p.waitForSelector('#game.exterior #sea:visible')
      }
      await tick()
      const state=run[view]=await p.evaluate(()=>{
        const q=s=>document.querySelector(s),hint=q('#hint'),text=q('#hintText'),box=hint.getBoundingClientRect()
        const free=['#helm','#top .stations','#top .timer'].every(sel=>{
          const r=q(sel).getBoundingClientRect()
          return box.right<=r.left||box.left>=r.right||box.bottom<=r.top||box.top>=r.bottom
        })
        const lines=Math.round(text.getBoundingClientRect().height/parseFloat(getComputedStyle(text).lineHeight))
        return {hint:text.innerText,free,lines,paused:!!q('[data-act=pause].active'),clock:q('#clock').innerText,
          crew:q('#crewCall').checkVisibility(),fits:hint.scrollWidth<=hint.clientWidth+1}
      })
      const id=[width,late?'late':'early',view].join('-')
      console.log(id,state.hint,state.lines)
      await p.screenshot({path:out+'/'+id+'.jpg',quality:88})
      assert.ok(state.paused&&state.clock===expected&&!state.crew)
      assert.match(state.hint,/Patch saved for a later breach/)
      assert.deepEqual(await orders(),original)
      assert.deepEqual(await storage(),before)
      if(!state.hint.startsWith(water)||!state.free||!state.fits||state.lines!==2)report.losses.push(id)
    }
    await press('v')
    await p.waitForSelector('#game:not(.exterior) #map:visible')
    await p.locator('#stationsToggle').press('Enter')
    await p.getByText('Chart tools',{exact:true}).press('Enter')
    await p.locator('[data-act=waypoint]:visible').press('Enter')
    run.plot=await p.innerText('#hintText')
    assert.match(run.plot,/Click to set W1/)
    if(!baseline)assert.ok(run.plot.startsWith(water))
    await p.screenshot({path:out+'/'+width+'-'+expected.slice(-2)+'-plot.jpg',quality:88})
    await press('Escape')
    assert.equal(await p.innerText('#hintText'),run.chart.hint)
    assert.deepEqual(await orders(),original)
    await press('Space')
    await tick()
    const live=run.live=await p.innerText('#hintText')
    assert.ok(!live.includes('Patch saved')&&live.includes('Water'))
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
