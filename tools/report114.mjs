// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/report114')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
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
  async function shot(name,held=true){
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
        report:q('#shipReading').innerText,cuts:q('[data-act=cuts]').innerText,watch:q('#watch').innerText,tags,inset:q('#map').getBoundingClientRect().width,
        selected:q('#groupWatch [data-member][aria-pressed=true]')?.dataset.member,
        button:mode.innerText,overflow:mode.scrollWidth-mode.clientWidth,
        formation:mode.getAttribute('aria-pressed')==='true',locked:q('[data-act=lockFrame]').getAttribute('aria-pressed')==='true'
      }
    })
    summary.steps.push({name,...state})
    console.log(name,state.watch,state.button,state.locked,state.orders.time,state.orders.rate)
    await p.screenshot({path:resolve(out,name+'.jpg'),quality:77})
    assert.equal(await paused(),held)
    assert.ok(await p.isVisible('#sea'))
    assert.equal(state.tags.length,state.formation?3:0)
    assert.ok(state.tags.every(t=>t.clear))
    assert.ok(state.overflow<=1,'Formation button overflow')
    return state
  }
  if(process.env.INSPECT){
    await click(act('settings'))
    await p.selectOption('#quality','economy')
    await click(act('close'))
    summary.quality='economy'
  }
  await click(act('ocean'))
  await key('Space')
  await p.waitForSelector('#sea:visible')
  await click(act('convoy'))
  await click(mode)
  await key('g')
  const start=await shot('fixed')
  assert.ok(start.formation&&start.locked)
  assert.match(start.button,/Fjord/i)
  const select=p.locator('#readShip')
  await select.focus()
  await key('b')
  const first=await shot('reading')
  assert.match(first.report,/Bergen.*00:00.*Paused/i)
  assert.match(first.cuts,/Auto camera.*On/i)
  assert.deepEqual(first.orders,start.orders)
  assert.deepEqual(first.tags,start.tags)
  assert.ok(first.locked&&first.formation)
  await click(act('cuts'))
  await click(p.locator('[data-rate="4"]'))
  await key('Space')
  assert.ok(!await paused())
  for(let i=0;i<12&&(await p.innerText('#clock')).slice(0,5)<'00:05';i++)await p.clock.fastForward(500)
  assert.match(await p.innerText('#shipReading'),/Bergen.*00:0[4-9].*4×/)
  await key('Space')
  const later=await shot('later')
  assert.match(later.cuts,/Auto camera.*Off/i)
  assert.ok(later.locked&&later.formation)
  assert.deepEqual(later.orders.helm,start.orders.helm)
  assert.equal(later.orders.rate,'4')
  assert.ok(later.report.includes(later.orders.time.slice(0,5)))
  await select.selectOption('G3')
  await tick()
  const tug=await shot('tug')
  assert.match(tug.report,/Puffin/)
  assert.deepEqual(tug.orders,later.orders)
  assert.deepEqual(tug.tags,later.tags)
  await select.selectOption('')
  assert.ok(await p.isHidden('#shipReading'))
  if(process.env.INSPECT){
    await key('i')
    await click(p.locator('[data-inspect="G3"]'))
    assert.match(await act('readCivilian').innerText(),/Puffin/)
    await p.screenshot({path:resolve(out,'inspect.jpg'),quality:88})
    await click(act('readCivilian'))
    const live=await shot('returned')
    assert.deepEqual(live.orders,tug.orders)
    assert.deepEqual(live.tags,tug.tags)
    assert.equal(live.report,tug.report)
    assert.ok(live.formation&&live.locked)
    assert.match(live.watch,/Sable lower left/)
    await key('Space')
    await key('i')
    await click(p.locator('[data-inspect="G2"]'))
    await click(act('readCivilian'))
    assert.ok(!await paused())
    const resumed=await shot('resumed',false)
    assert.match(resumed.report,/Bergen.*4×/)
    assert.notEqual(resumed.orders.time,tug.orders.time)
    assert.equal(resumed.selected,tug.selected)
    await key('Space')
    await key('o')
    assert.ok(await p.isHidden('#groupWatch'))
    await key('i')
    assert.ok(await p.isVisible('#convoySheet'))
    assert.equal(await p.locator('[data-act=readCivilian]').count(),0)
  }
  assert.deepEqual(summary.errors,[])
  console.log('PASS')
}finally{
  await b.close()
  await writeFile(resolve(out,'live.json'),JSON.stringify(summary,null,2)+'\n')
}
