import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||"docs/evidence/core220/live"
await mkdir(out,{recursive:true})
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const log={viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:b.version(),steps:[],errors:[]}
try{
  const p=await b.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector){
    const el=p.locator(selector+':visible')
    const r=await el.boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=viewport.width+1&&r.y+r.height<=viewport.height+1,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(2,2)
    await tick(125)
  }
  const act=key=>click('[data-act='+key+']')
  await act('ocean')
  await tick(250)
  if(!await p.isVisible('[data-act=pause].active'))await p.keyboard.press('Space')
  await act('chart')
  assert.match(await p.innerText('#mission'),/Norwegian Sea/i)
  const graph=p.locator("#aheadGraph")
  const key=async k=>{await p.keyboard.press(k);await tick(125)}
  const read=()=>p.evaluate(()=>{
    const byId=id=>document.getElementById(id)
    const el=byId('profileMark'),ring=getComputedStyle(el,'::before')
    const rect=el.getBoundingClientRect(),r=parseFloat(ring.width)/2
    const [m,s]=byId('clock').innerText.slice(0,5).split(':').map(Number)
    return {
      elapsed:60*m+s,
      depth:byId('depthVal').innerText,
      orders:['heading','speed','depth'].map(k=>Number(byId(k).value)),
      hazard:byId('aheadAlert').textContent,
      tracking:byId('aheadJump').getAttribute('aria-pressed'),
      ahead:Number(byId('aheadGraph').getAttribute('aria-valuenow')),
      selected:document.querySelector('#depthAhead div:last-child strong').innerText,
      clearance:document.querySelectorAll('#depthAhead output')[2].innerText,
      aroundWarning:el.classList.contains("aroundWarning"),
      marker:el.checkVisibility()?{label:el.textContent,risk:el.classList.contains('risk'),
        x:rect.x+parseFloat(ring.left)+r,y:rect.y+parseFloat(ring.top)+r}:null
    }
  })
  async function record(name,depth=220){
    await tick(200)
    const state=await read()
    log.steps.push({name,...state})
    console.log(name,state)
    await p.screenshot({path:out+'/'+name+'.jpg',quality:88})
    assert.deepEqual(state.orders,[36,9,depth])
    return state
  }
  await act('local')
  await act('center')
  for(let i=0;i<12;i++)await act('in')
  await key('y')
  const start=await record('start',38)
  assert.ok(start.marker&&!start.marker.risk&&!start.hazard)
  const depth=p.locator('#depth')
  await depth.press('End')
  await depth.blur()
  await tick(200)
  assert.match((await read()).hazard,/^Grounding/)
  await graph.press('Home')
  assert.equal((await read()).ahead,0)
  await click('#aheadJump')
  const hazard=async name=>{
    const state=await record(name)
    assert.equal(state.tracking,'true')
    assert.ok(state.marker?.risk)
    assert.equal(state.clearance,'0 m')
    assert.equal(state.hazard,'Grounding · '+state.marker.label)
    assert.equal(state.selected.split(' · ')[0],state.marker.label)
    assert.equal(state.elapsed+state.ahead,73)
    return state
  }
  const ordered=await hazard('ordered')
  assert.equal(ordered.ahead,73)
  assert.notDeepEqual(ordered.marker,start.marker)
  await key('Space')
  for(let i=0;i<12;i++)await tick(1000)
  assert.equal(await p.isVisible('[data-act=pause].active'),false)
  await key('Space')
  const focused=await hazard('focused')
  assert.equal(focused.ahead,61)
  assert.notEqual(focused.hazard,ordered.hazard)
  // One explicit slider step returns to relative time inspection.
  await graph.press('ArrowRight')
  const manual=await record('manual')
  assert.ok(manual.aroundWarning)
  assert.equal(manual.tracking,'false')
  assert.equal(manual.ahead,focused.ahead+1)
  assert.equal(manual.elapsed,focused.elapsed)
  assert.equal(manual.marker.label,'Cursor +1:02')
  await key('Space')
  for(let i=0;i<5;i++)await tick(1000)
  await key('Space')
  const offset=await record('offset')
  assert.ok(offset.aroundWarning)
  assert.equal(offset.tracking,'false')
  assert.equal(offset.elapsed,manual.elapsed+5)
  assert.equal(offset.ahead,manual.ahead)
  assert.equal(offset.marker.label,manual.marker.label)
  assert.notEqual(offset.hazard,manual.hazard)
  await click('#aheadJump')
  const later=await hazard('later')
  assert.equal(later.elapsed,offset.elapsed)
  assert.equal(later.hazard,offset.hazard)
  assert.ok(later.elapsed>=12&&later.depth!==ordered.depth)
  assert.notEqual(later.marker.y,ordered.marker.y)
  await act('in')
  const zoomed=await hazard('zoomed')
  assert.ok(zoomed.marker.y<later.marker.y&&zoomed.marker.x>later.marker.x)
  await p.mouse.move(250,170)
  await p.mouse.down()
  await p.mouse.move(330,210,{steps:5})
  await p.mouse.up()
  const panned=await hazard('panned')
  assert.equal(panned.marker.x-zoomed.marker.x,80)
  assert.equal(panned.marker.y-zoomed.marker.y,40)
  await act('measure')
  assert.equal((await record('measure')).marker,null)
  await act('measure')
  assert.deepEqual((await hazard('restored')).marker,panned.marker)
  // A second activation releases the cursor. Reopening the panel and
  // clearing the risk must both require a fresh opt-in.
  await click('#aheadJump')
  assert.equal((await read()).tracking,'false')
  await click('#aheadJump')
  assert.equal((await read()).tracking,'true')
  await key('y')
  assert.equal((await read()).marker,null)
  await key('y')
  assert.equal((await read()).tracking,'false')
  await click('#aheadJump')
  const rect=await graph.boundingBox()
  await p.mouse.move(rect.x+rect.width*.6,rect.y+rect.height/2)
  assert.equal((await read()).tracking,'false')
  await click('#aheadJump')
  assert.equal((await read()).tracking,'true')
  await depth.press('Home')
  await tick(200)
  const storm=await record('storm',0)
  assert.equal(storm.hazard,'Storm damage · '+storm.marker.label)
  assert.equal(storm.tracking,'true')
  assert.ok(storm.marker.risk)
  // Surfacing swaps one hazard for another. Choose clear water to release tracking.
  await depth.fill('38')
  await tick(200)
  assert.equal((await read()).hazard,'')
  assert.equal((await read()).tracking,'false')
  await depth.press('End')
  await tick(200)
  assert.match((await read()).hazard,/^Grounding/)
  assert.equal((await read()).tracking,'false')
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await b.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
