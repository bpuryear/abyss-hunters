// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/continuity135')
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
  const reportSelector=process.env.REPORT||'#shipReading,#chartReading,#chartReport,[aria-label="Live ship report"]'
  const capture=async(name,external)=>{
    await p.mouse.move(1,1)
    await tick()
    const state=await p.evaluate(sel=>{
      const q=s=>document.querySelector(s)
      const r=[...document.querySelectorAll(sel)].find(e=>e.getClientRects().length)
      return {
        clock:q('#clock').innerText.slice(0,5),helm:['heading','speed','depth'].map(id=>q('#'+id).value),
        rate:q('[data-rate].active')?.dataset.rate,cuts:q('[data-act=cuts]').innerText,
        selected:q('#readShip').value,report:r?.innerText??'',box:r?.getBoundingClientRect().toJSON(),
        overflow:r?r.scrollWidth-r.clientWidth:null,formation:q('[data-act=formation]').getAttribute('aria-pressed'),
        lock:q('[data-act=lockFrame]').getAttribute('aria-pressed'), guide:q('[data-act=guide]').textContent
      }
    },reportSelector)
    summary.steps.push({name,...state})
    console.log(name,state.clock,state.rate,state.report)
    await p.screenshot({path:resolve(out,name+'.jpg'),quality:85})
    assert.equal(await paused(),false)
    assert.equal(await p.isVisible('#sea'),external)
    assert.equal(state.rate,'4')
    assert.equal(state.selected,'G2')
    assert.match(state.cuts,/Off/i)
    if(!external&&process.env.BASELINE==='1')return state
    assert.match(state.report,/Bergen.*4×/)
    assert.ok(state.report.includes(state.clock))
    assert.ok(state.overflow<=1)
    const {x,y,right,bottom}=state.box
    assert.ok(x>=0&&y>=0&&right<=width+1&&bottom<=height+1)
    return state
  }
  await click(act('ocean'))
  await key('Space')
  await p.waitForSelector('#sea:visible')
  await click(act('convoy'))
  await click(p.locator('#groupWatch [data-act=formation]'))
  await key('g')
  await p.selectOption('#readShip','G2')
  await tick()
  await click(act('cuts'))
  await click(p.locator('[data-rate="4"]'))
  await key('Space')
  const start=await capture('external',true)
  assert.equal(start.lock,'true')
  assert.equal(start.formation,'true')
  await click(act('chart'))
  const chart=await capture('chart',false)
  for(let i=0;i<4;i++)await p.clock.fastForward(500)
  const later=await capture('later',false)
  assert.ok(later.clock>chart.clock)
  await key('v')
  await p.waitForSelector('#sea:visible')
  const returned=await capture('returned',true)
  for(const s of [chart,later,returned]){
    assert.deepEqual(s.helm,start.helm)
    assert.equal(s.guide,start.guide)
  }
  assert.equal(returned.lock,start.lock)
  assert.equal(returned.formation,start.formation)
  assert.deepEqual(summary.errors,[])
  console.log('PASS')
}finally{
  await b.close()
  await writeFile(resolve(out,'live.json'),JSON.stringify(summary,null,2)+'\n')
}
