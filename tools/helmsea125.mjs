// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const baseline=!!process.env.BASELINE
const out=resolve(process.env.OUT||(baseline?'docs/evidence/core125/seaOld':'docs/evidence/core125/sea'))
const body=await readFile(process.env.BUILD||(baseline?'../Abyss-0.124.0.html':'dist/Abyss.html'))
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
  p.setDefaultTimeout(60000)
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
  await click(act('continueBattle'))
  await click(act('external'))
  await p.waitForSelector('#sea:visible')
  await click(act('convoy'))
  await click(mode)
  await key('g')
  await p.selectOption('#readShip','G1')
  await click(p.locator('[data-rate="4"]'))
  async function shot(name,save=true){
    await p.mouse.move(1,1)
    await tick()
    const row=await p.evaluate(()=>{
      const q=s=>document.querySelector(s)
      const controls=[...document.querySelectorAll('[data-act=guide],[data-act=course],[data-act=foldGuide],[data-act=watchHelm]')].map(e=>{
        const r=e.getBoundingClientRect()
        const visible=e.checkVisibility()&&r.width>0&&r.height>0
        const clipped=visible&&(r.x<0||r.y<0||r.right>innerWidth||r.bottom>innerHeight||e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1)
        const clear=visible&&[.05,.5,.95].every(f=>e.contains(document.elementFromPoint(r.x+f*r.width,r.y+.5*r.height)))
        return {act:e.dataset.act,box:visible?[r.x,r.y,r.width,r.height]:null,visible,clear,clipped,enabled:!e.disabled,text:e.textContent}
      })
      return {
        controls, time:q('#clock').innerText,rate:q('[data-rate].active').dataset.rate,
        helm:['heading','speed','depth'].map(id=>q('#'+id).value),
        folded:q('#game').classList.contains('folded'),locked:q('[data-act=lockFrame]').getAttribute('aria-pressed')==='true',
        read:q('#readShip').value,report:q('#shipReading').innerText,event:q('[data-act=watchEvent]').innerText,watch:q('#watch').innerText,
        overflow:q('#battle').scrollHeight-q('#battle').clientHeight
      }
    })
    summary.steps.push({name,...row})
    console.log(name,row.event,row.controls.filter(c=>c.visible))
    if(save)await p.screenshot({path:resolve(out,name+'.jpg'),quality:83})
    assert.equal(row.read,'G1')
    assert.match(row.watch,/Camera fixed/)
    assert.ok(row.locked&&await paused()&&await p.isVisible('#sea'))
    assert.equal(row.time,'05:32 / 22:00')
    assert.equal(row.rate,'4')
    if(!row.folded){
      assert.match(row.report,/Yielding to traffic since 04:01/)
      assert.ok(row.overflow<=1)
    }
    const expected=baseline?(row.folded?['foldGuide']:[]):['watchHelm']
    assert.deepEqual(row.controls.filter(c=>c.visible).map(c=>c.act),expected)
    assert.deepEqual(accessible(row).map(c=>c.act),expected)
    return row
  }
  const accessible=row=>row.controls.filter(c=>c.clear&&!c.clipped&&c.enabled)
  await p.clock.fastForward(1800)
  const open=await shot('open')
  assert.deepEqual(open.helm,['36','9','38'])
  assert.ok(!open.folded)
  await key('o')
  const folded=await shot('folded')
  assert.ok(folded.folded)
  assert.deepEqual(folded.helm,open.helm)
  assert.ok(accessible(folded).length)
  await click(act(accessible(folded)[0].act))
  const auto=await shot('foldedAuto',false)
  assert.match(auto.event,/auto.*16 kn.*North.*20:56/is)
  await key('o')
  const restored=await shot('restored')
  assert.deepEqual(restored.helm,auto.helm)
  assert.equal(restored.report,open.report)
  if(!baseline){
    assert.match(accessible(open)[0].text,/Auto North.*16 kn/i)
    assert.match(accessible(restored)[0].text,/Release Auto/i)
    await click(act(accessible(restored)[0].act))
    const released=await shot('released',false)
    assert.match(released.event,/manual.*16 kn/is)
    await key('a')
    const engaged=await shot('engaged',false)
    assert.match(engaged.event,/auto.*16 kn.*North.*20:56/is)
    assert.deepEqual(engaged.helm,restored.helm)
    await key('a')
    const manual=await shot('manual',false)
    assert.match(manual.event,/manual.*16 kn/is)
    await click(act('watchHelm'))
    const final=await shot('final',false)
    assert.deepEqual(final.helm,restored.helm)
    assert.equal(final.event,restored.event)
    assert.equal(final.report,open.report)
    assert.deepEqual(accessible(open)[0].box,accessible(folded)[0].box)
    assert.deepEqual(accessible(auto)[0].box,accessible(restored)[0].box)
  }
  assert.deepEqual(summary.errors,[])
  console.log('PASS')
}finally{
  await b.close()
  await writeFile(resolve(out,'live.json'),JSON.stringify(summary,null,2)+'\n')
}
