// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BASELINE==='1',outer=process.env.OUTER==='1'
const command='bookWatch'
const out=process.env.OUT||'/tmp/inspection157'
await mkdir(out,{recursive:true})
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas']})
const log={viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:b.version(),steps:[],errors:[]}
try{
  const p=await b.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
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
  const shot=async name=>{
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.screenshot({path:out+'/'+name+'.jpg',quality:78})
    log.steps.push(name)
  }
  const act=key=>click('[data-act='+key+']')
  await p.evaluate(()=>localStorage.setItem('options',JSON.stringify({assist:true})))
  await p.reload()
  await act('planner')
  await click('[data-brief=kelda]')
  const seed=Number(process.env.SEED??8)
  await p.fill('#encounterNumber',String(seed))
  await click('[data-helm=auto]')
  await click('[data-watch="2"]')
  if(outer)await click('[data-route=outer]')
  await act('launchPlan')
  await act('chart')
  const brief=()=>click('.stations [data-act=brief]')
  await click('[data-rate="32"]')
  const paused=()=>p.isVisible('[data-act=pause].active')
  if(await paused())await p.keyboard.press('Space')
  for(let i=0;i<15&&!await paused();i++)await tick(1000)
  const key=async k=>{await p.keyboard.press(k);await tick(160)}
  const lanes=async name=>{
    await shot(name)
    const x=await p.evaluate(()=>({
      clock:document.querySelector('#clock').innerText,
      watch:document.querySelector('#watch').innerText,hint:document.querySelector('#hintText').innerText,
      lanes:['mainLane','alternateLane'].map(id=>{
        const el=document.getElementById(id)
        return {name:el.firstElementChild.innerText,notice:el.lastElementChild.innerText,
          height:el.offsetHeight,width:el.clientWidth,overflow:el.scrollWidth-el.clientWidth}
      })
    }))
    log.steps.push(x)
    return x
  }
  assert.match(await p.innerText('#clock'),/03:30/)
  await brief()
  await act(command)
  await lanes('booked')
  await act('changeLane')
  await click('#panel [data-act=confirmPassage]')
  await lanes('switched')
  await key('v')
  await p.waitForSelector('#sea:visible')
  await act('convoy')
  await click('[data-member=G2]')
  assert.match(await p.innerText('#watch'),/watching bergen/i)
  await click('[data-rate="4"]')
  if(await paused())await key('Space')
  for(let i=0;i<4;i++)await tick(1000)
  if(!await paused())await key('Space')
  const before=await lanes('inspection')
  await act('menu')
  await act('saveBattle')
  const raw=await p.evaluate(()=>localStorage.getItem('abyss.single.1'))
  log.packet=JSON.parse(raw)
  await p.reload()
  await act('continueBattle')
  assert.ok(await paused())
  const after=await lanes('restored')
  await key('v')
  await p.waitForSelector('#sea:visible')
  const camera=await lanes('camera')
  assert.equal(after.clock,before.clock)
  assert.equal(camera.clock,before.clock)
  if(!baseline){
    assert.match(camera.watch,/watching bergen/i)
    assert.match(after.hint,/V to watch Bergen/i)
    assert.match(camera.hint,/Orders to Sable/i)
    assert.doesNotMatch(camera.hint,/V to watch/i)
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),raw)
    assert.deepEqual(log.packet[3].slice(1),[[210,'bookWatch',null],[210,'divert',null]])
    for(const frame of [before,after,camera]){
      const [pilot,active]=outer?[...frame.lanes].reverse():frame.lanes
      assert.match(pilot.name,/pilot/i)
      assert.doesNotMatch(active.name,/pilot/i)
      assert.match(active.name,/◆/)
      for(const lane of frame.lanes)assert.match(lane.name,/hold locked/i)
      assert.doesNotMatch(pilot.name,/◆/)
      assert.ok(frame.lanes.every(l=>l.overflow<=1&&l.height<=46))
    }
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  console.log(log)
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
