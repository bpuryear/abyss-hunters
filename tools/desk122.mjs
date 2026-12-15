// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/desk122')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import {encodeBattle,decodeBattle} from '../single-check.js'
const state=startEncounter(63,false,0,true,'ocean112')
const start=332
while(state.time<start&&!state.result)step(state)
const raw=encodeBattle(state,[[0,'ocean112',0]])
assert.equal(decodeBattle(raw).state.time,start)
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(300000)
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(raw=>localStorage.setItem('abyss.single.1',raw),raw)
  await p.reload()
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=()=>p.clock.fastForward(150)
  const act=name=>p.locator('[data-act="'+name+'"]:visible').last()
  async function click(el){
    const r=await el.boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,'Control clipped: '+el)
    assert.ok(await el.evaluate(e=>{
      const r=e.getBoundingClientRect()
      return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }),'Control obscured: '+el)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await tick()
  }
  const paused=()=>p.isVisible('[data-act=pause].active')
  const key=async k=>{await p.keyboard.press(k);await tick()}
  summary.viewport={width,height}
  const mode=p.locator('#groupWatch [data-act=formation]')
  async function shot(name){
    await p.mouse.move(1,1)
    await p.clock.fastForward(1800)
    await tick()
    const state=await p.evaluate(()=>{
      const q=s=>document.querySelector(s)
      const watchHelm=q('[data-act=watchHelm]:not([hidden])')
      const tags=[...document.querySelectorAll('#formationLabels [data-ship]')].filter(el=>el.getClientRects().length).map(el=>{
        const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
        return {ship:el.dataset.ship,x,y,leader:parseFloat(el.style.getPropertyValue('--leader')),clear:el.contains(document.elementFromPoint(x,y))}
      })
      const mode=q('#groupWatch [data-act=formation]')
      const event=q('[data-act=watchEvent]'),strip=q('#watchLine').getBoundingClientRect()
      const inspect=el=>{
        const rect=el.getBoundingClientRect(),hit=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)
        return {text:el.innerText,clear:el.contains(hit),clipped:el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1||rect.y<strip.y-1||rect.bottom>strip.bottom+1||rect.x<0||rect.right>innerWidth}
      }
      return {
        event:inspect(event),actions:[watchHelm?'watchHelm':'cuts','changeLane','fold'].map(name=>{
          const el=q('[data-act='+name+']')
          return [name,inspect(el).clear]
        }),folded:q('#game').classList.contains('folded'),read:q('#readShip').value,
        orders:{time:q('#clock').innerText,rate:q('[data-rate].active').dataset.rate,
          helm:['heading','speed','depth'].map(id=>q('#'+id).value),guide:(watchHelm||q('[data-act=guide]')).textContent},
        scroll:q('#battle').scrollHeight-q('#battle').clientHeight,bottom:q('#groupWatch').getBoundingClientRect().bottom,reportOverflow:q('#shipReading').scrollWidth-q('#shipReading').clientWidth,notice:q('#trafficNotice').innerText,report:q('#shipReading').innerText,cuts:q('[data-act=cuts]').innerText,watch:q('#watch').innerText,tags,inset:q('#map').getBoundingClientRect().width,
        selected:q('#groupWatch [data-member][aria-pressed=true]')?.dataset.member,
        button:mode.innerText,overflow:mode.scrollWidth-mode.clientWidth,
        formation:mode.getAttribute('aria-pressed')==='true',locked:q('[data-act=lockFrame]').getAttribute('aria-pressed')==='true'
      }
    })
    summary.steps.push({name,...state})
    console.log(name,state.watch,state.button,state.locked,state.orders.time,state.orders.rate)
    await p.screenshot({path:resolve(out,name+'.jpg'),quality:77})
    assert.ok(await paused()&&await p.isVisible('#sea'))
    assert.equal(state.tags.length,3)
    assert.equal(state.read,'G1')
    assert.equal(state.orders.rate,'4')
    assert.ok(state.locked)
    assert.match(state.watch,/Camera fixed/)
    assert.ok(!state.event.clipped&&state.event.clear,'Watch text clipped or obscured '+JSON.stringify(state.event))
    assert.ok(state.actions.every(([,hit])=>hit),JSON.stringify(state.actions))
    if(!process.env.BASELINE){
      for(const pattern of [/Sable/i,/manual/i,/9\s*kn/i,/East/i,/no entry/i,/22:00/])assert.match(state.event.text,pattern)
    }
    assert.ok(state.tags.every(t=>t.clear))
    if(!process.env.BASELINE)assert.ok(state.scroll<=1,'Panel scrolls '+state.scroll+'px')
    assert.ok(state.reportOverflow<=1)
    assert.ok(state.overflow<=1,'Formation button overflow')
    return state
  }
  await click(act('continueBattle'))
  await click(act('external'))
  await p.waitForSelector('#sea:visible')
  await click(act('convoy'))
  await click(mode)
  await key('g')
  await p.selectOption('#readShip','G1')
  await click(p.locator('[data-rate="4"]'))
  const first=await shot('delay')
  assert.match(first.report,/Yielding to traffic since 04:01/)
  if(process.env.BASELINE)assert.match(first.notice,/01:31/)
  assert.deepEqual(first.orders.helm,['36','9','38'])
  assert.equal(first.orders.time,'05:32 / 22:00')
  assert.ok(!first.folded)
  await key('o')
  const folded=await shot('folded')
  assert.ok(folded.folded)
  if(process.env.RECOVER){
    await click(act(await p.isVisible('[data-act=watchHelm]')?'watchHelm':'foldGuide'))
    summary.guide=await p.innerText('[data-act=watchEvent]')
    console.log(summary.guide)
    assert.match(summary.guide,process.env.BASELINE?/Sable.*Auto.*16 kn.*North.*20:56/is:/Sable.*Auto.*16 kn.*East.*20:56/is)
    assert.equal(await p.inputValue('#speed'),'16')
    assert.ok(await paused())
    assert.equal(await p.innerText('#clock'),first.orders.time)
    assert.equal(await p.inputValue('#readShip'),'G1')
    await p.screenshot({path:resolve(out,'guide.jpg'),quality:88})
    await key('o')
    await key('v')
    const done=()=>p.isVisible('#reviewTime')
    for(let i=0;i<12&&!await done();i++){
      await click(p.locator('[data-rate="32"]:visible'))
      if(await paused())await p.keyboard.press('Space')
      for(let j=0;j<24&&!await paused()&&!await done();j++)await p.clock.fastForward(1000)
    }
    assert.ok(await done())
    summary.result=await p.innerText('#panel')
    await p.screenshot({path:resolve(out,'result.jpg'),quality:88})
    assert.match(summary.result,process.env.BASELINE?/Passage cleared/i:/Patrol complete/i)
    assert.match(summary.result,/20:56 OF 22:00/i)
  }else{
    await key('o')
    const restored=await shot('restored')
    assert.ok(!restored.folded)
    for(const view of [folded,restored])assert.deepEqual(view.orders,first.orders)
    assert.deepEqual(restored.report,first.report)
    assert.deepEqual(restored.tags,first.tags)
    await key('Space')
    for(let i=0;i<6&&(await p.innerText('#clock')).startsWith('05:32');i++)await p.clock.fastForward(400)
    if(!await paused())await key('Space')
    const later=await shot('resumed')
    assert.match(later.report,/Sailing independently since 05:33/)
    if(process.env.BASELINE)assert.match(later.notice,/Delay ended at 05:33/)
    assert.equal(later.orders.guide,first.orders.guide)
    assert.deepEqual(later.orders.helm,first.orders.helm)
    assert.equal(later.orders.rate,'4')
    assert.ok(first.locked&&later.locked)
    if(!process.env.BASELINE)for(const row of [first,later])assert.match(row.report,/11:00/)
  }
  assert.deepEqual(summary.errors,[])
  console.log('PASS')
}finally{
  await b.close()
  await writeFile(resolve(out,'live.json'),JSON.stringify(summary,null,2)+'\n')
}
