// BUILD=/tmp/stations-old.html OUT=/tmp/so-old node tools/stations-open.mjs --baseline
// OUT=/tmp/so-one node tools/stations-open.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/stations-open'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}

// Read the page before moving focus or letting Playwright scroll an action into view.
function inspect(){
  const q=sel=>document.querySelector(sel),desk=q('#patrolDesk'),body=q('#deskBody')
  const label=el=>el.id||el.getAttribute('aria-label')||el.dataset.act||el.innerText
  const bounds=desk.getBoundingClientRect()
  function visible(el){
    const r=el.getBoundingClientRect(),x=r.x+r.width/2
    return r.width>0&&r.height>0&&r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&
      [r.top+1,r.top+r.height/2,r.bottom-1].every(y=>el.contains(document.elementFromPoint(x,y)))
  }
  const rows=[...body.querySelectorAll('button')].filter(b=>b.checkVisibility())
  const menu=q('#deskBody [data-act=menu]'),last=menu.getBoundingClientRect()
  return {focus:label(document.activeElement),ring:document.activeElement.matches(':focus-visible'),
    positions:Object.fromEntries(rows.map(el=>{
      const r=el.getBoundingClientRect()
      return [label(el),[r.x,r.y,r.width,r.height].map(Math.round)]
    })),
    rows:rows.map(label),clipped:rows.filter(b=>!visible(b)).map(label),
    close:visible(q('#deskClose')),menu:visible(menu),menuBottom:bounds.bottom-last.bottom,
    deskScroll:desk.scrollTop,bodyScroll:body.scrollTop,
    overflow:[desk.scrollHeight-desk.clientHeight,body.scrollHeight-body.clientHeight]}
}
try{
  for(const [width,height,scale] of [[960,600,120],[1280,720,100]]){
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=k=>p.keyboard.press(k),toggle=p.locator('#stationsToggle')
    const desk=p.locator('#patrolDesk[data-page=Stations]'),menu=desk.locator('[data-act=menu]')
    const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    const status=()=>p.evaluate(()=>({time:document.querySelector('#clock').innerText,
      paused:!!document.querySelector('[data-act=pause].active'),
      orders:['heading','speed','depth'].map(k=>document.getElementById(k).value)}))
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.locator('#newPatrol').press('Enter')
    await p.locator('#home [data-act=ocean]').press('Enter')
    await p.waitForSelector('#game.exterior')
    await press('Space')
    const start=await status()
    assert.ok(start.paused)
    for(const view of ['exterior','chart']){
      if(view==='chart'){
        await press('v')
        await p.waitForSelector('#game:not(.exterior)')
      }
      const before=await storage() // V changes the first-run tip, independent of Stations.
      const name=width+'-'+view,run={width,height,scale,view,start}
      report.runs.push(run)
      const shot=stage=>p.screenshot({path:out+'/'+name+'-'+stage+'.jpg',quality:90})
      async function closed(by){
        assert.ok(await desk.isHidden())
        run[by]=await p.evaluate(()=>({focus:document.activeElement.id,ring:document.activeElement.matches(':focus-visible')}))
        assert.deepEqual(run[by],{focus:'stationsToggle',ring:true})
        assert.equal(await toggle.getAttribute('aria-expanded'),'false')
        assert.deepEqual(await status(),start)
      }
      await toggle.press('Enter')
      await desk.waitFor()
      run.open=await p.evaluate(inspect)
      console.log(name,run.open.positions['Patrol menu'],run.open.clipped)
      if(view==='chart'){
        const sea=report.runs.at(-2).open.positions
        run.shifted=Object.entries(run.open.positions).filter(([id,r])=>
          sea[id]&&r.slice(0,2).some((n,i)=>n!==sea[id][i])).map(([id])=>id)
        console.log('Changed button origins:',run.shifted)
        if(run.shifted.length)report.losses.push(name+' moved: '+run.shifted.join(', '))
        if(!baseline)assert.deepEqual(run.open.positions["Patrol menu"],sea["Patrol menu"])
      }
      await shot('open')
      assert.ok(run.open.close&&run.open.focus==='deskClose'&&run.open.ring)
      if(!run.open.menu||run.open.clipped.length)report.losses.push(name+' clipped on opening: '+run.open.clipped.join(', '))
      await press('Enter')
      await closed('close')
      await press('Enter')
      await desk.waitFor()
      run.tabs=0
      while(!await menu.evaluate(el=>document.activeElement===el)){
        assert.ok(run.tabs++<run.open.rows.length,'Tab left Stations before Patrol menu')
        await press('Tab')
      }
      run.last=await p.evaluate(inspect)
      await shot('last')
      assert.ok(run.last.ring&&run.last.menu)
      if(!run.last.close)report.losses.push(name+' Close hidden after Tab')
      await press('Enter')
      await p.waitForSelector('#panel[open] [data-act=saveLoad]:visible')
      await shot('pause')
      await press('Escape')
      await p.waitForSelector('#panel',{state:'hidden'})
      run.menuFocus=await p.evaluate(()=>document.activeElement.dataset.act||document.activeElement.id)
      assert.equal(run.menuFocus,'menu')
      await press('Escape')
      await closed('escape')
      await shot('escape')
      assert.deepEqual(await storage(),before)
      run.storageUnchanged=true
    }
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=!report.losses.length
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
