// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/delay115')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import {encodeBattle,decodeBattle} from '../single-check.js'
const state=startEncounter(63,false,0,true,'ocean112')
const deadline=process.env.DEADLINE==='1'
const start=deadline?660:332
while(state.time<start&&!state.result)step(state)
const raw=encodeBattle(state,[[0,'ocean112',0]])
assert.equal(decodeBattle(raw).state.time,start)
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(120000)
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
      const tags=[...document.querySelectorAll('#formationLabels [data-ship]')].filter(el=>el.getClientRects().length).map(el=>{
        const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
        return {ship:el.dataset.ship,x,y,leader:parseFloat(el.style.getPropertyValue('--leader')),clear:el.contains(document.elementFromPoint(x,y))}
      })
      const mode=q('#groupWatch [data-act=formation]')
      return {
        orders:{time:q('#clock').innerText,rate:q('[data-rate].active').dataset.rate,
          helm:['heading','speed','depth'].map(id=>q('#'+id).value),guide:q('[data-act=guide]').textContent},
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
    assert.equal(state.tags.length,state.formation?3:0)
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
  const first=await shot(deadline?'appointment':'delay')
  if(!deadline){
    assert.match(first.report,/Yielding to traffic since 04:01/)
    assert.match(first.notice,/01:31/)
  }
  await key('Space')
  for(let i=0;i<6&&(await p.innerText('#clock')).startsWith(deadline?'11:00':'05:32');i++)await p.clock.fastForward(400)
  if(!await paused())await key('Space')
  const later=await shot(deadline?'missed':'resumed')
  if(deadline){
    assert.match(later.report,/missed 11:00.*unchanged/)
    assert.match(later.report,/North 12 s · Outer 210 s/)
  }else{
    assert.match(later.report,/Sailing independently since 05:33/)
    assert.match(later.notice,/Delay ended at 05:33/)
  }
  assert.deepEqual(later.orders.helm,first.orders.helm)
  assert.equal(later.orders.rate,'4')
  assert.ok(first.locked&&later.locked)
  if(!process.env.BASELINE)for(const row of [first,later])assert.match(row.report,/11:00/)
  assert.deepEqual(summary.errors,[])
  console.log('PASS')
}finally{
  await b.close()
  await writeFile(resolve(out,'live.json'),JSON.stringify(summary,null,2)+'\n')
}
