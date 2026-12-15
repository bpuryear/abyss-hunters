// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/choice123')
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
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),errors:[]}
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
  const shot=name=>p.screenshot({path:resolve(out,name+'.jpg'),quality:80})
  const read=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s)
    return {
      clock:q('#clock').innerText,rate:q('[data-rate].active').dataset.rate,
      helm:['heading','speed','depth'].map(id=>q('#'+id).value),
      event:q('[data-act=watchEvent]').innerText,watch:q('#watch').innerText,
      read:q('#readShip').value,report:q('#shipReading').innerText,
      locked:q('[data-act=lockFrame]').getAttribute('aria-pressed')
    }
  })
  await click(act('continueBattle'))
  await click(act('external'))
  await p.waitForSelector('#sea:visible')
  await click(act('convoy'))
  await click(mode)
  await key('g')
  await p.selectOption('#readShip','G1')
  await click(p.locator('[data-rate="4"]'))
  const first=summary.first=await read()
  assert.match(first.report,/Yielding to traffic since 04:01/)
  assert.equal(first.read,'G1')
  assert.equal(first.rate,'4')
  assert.equal(first.locked,'true')
  assert.deepEqual(first.helm,['36','9','38'])
  assert.equal(first.clock,'05:32 / 22:00')
  assert.match(first.event,process.env.BASELINE?/North.*No entry by 22:00/i:/East.*No entry by 22:00/i)
  assert.ok(await paused())
  const open=async()=>{
    await click(act('changeLane'))
    assert.ok(await p.isVisible('#passageReview'))
    const dialog=await p.locator('#panel').evaluate(el=>{
      const bounds=el.getBoundingClientRect()
      return {focus:document.activeElement.dataset.act,
        text:el.innerText,scroll:[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight],
        controls:[...el.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>{
          const r=b.getBoundingClientRect()
          return {act:b.dataset.act,clear:b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),
            clipped:r.x<Math.max(bounds.x,0)||r.y<Math.max(bounds.y,0)||r.bottom>Math.min(bounds.bottom,innerHeight)||r.right>Math.min(bounds.right,innerWidth)||b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+1}
        })}
    })
    assert.equal(dialog.focus,'close')
    return dialog
  }
  const opener=await act('changeLane').boundingBox()
  const dialog=summary.comparison=await open()
  const x=opener.x+opener.width/2,y=opener.y+opener.height/2
  summary.underPointer=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('button')?.dataset.act,[x,y])
  if(!process.env.BASELINE){
    assert.equal(summary.underPointer,'close')
    assert.match(dialog.text,/If ordered · Hold ends 20:56/i)
  }
  await shot('compare')
  console.log(dialog)
  if(process.env.BASELINE)await click(p.locator('#panel [data-act=close]'))
  else{
    await p.mouse.click(x,y)
    await tick()
  }
  assert.ok(!await p.isVisible('#passageReview'))
  assert.ok(await paused())
  assert.deepEqual(await read(),first)
  summary.cancelUnchanged=true
  assert.deepEqual(await open(),dialog)
  summary.reopened=true
  assert.deepEqual(dialog.scroll,[0,0])
  assert.ok(dialog.controls.every(c=>c.clear&&!c.clipped))
  if(!process.env.BASELINE){
    assert.ok(await act('autoPassage').isVisible())
    await click(act('autoPassage'))
    assert.ok(!await p.isVisible('#passageReview'))
    const after=summary.after=await read()
    await shot('auto')
    console.log(after)
    assert.ok(await paused())
    assert.equal(after.clock,first.clock)
    assert.equal(after.rate,first.rate)
    assert.equal(after.read,first.read)
    assert.equal(after.report,first.report)
    assert.equal(after.watch,first.watch)
    assert.equal(after.locked,first.locked)
    assert.equal(after.helm[1],'16')
    assert.match(after.event,/Sable.*Auto.*16 kn.*East.*20:56/is)
    await key('v')
    const done=()=>p.isVisible('#reviewTime')
    for(let i=0;i<12&&!await done();i++){
      await click(p.locator('[data-rate="32"]:visible'))
      if(await paused())await p.keyboard.press('Space')
      for(let j=0;j<24&&!await paused()&&!await done();j++)await p.clock.fastForward(1000)
    }
    assert.ok(await done())
    summary.result=await p.innerText('#panel')
    await shot("result")
    assert.match(summary.result,/Patrol complete/i)
    assert.match(summary.result,/20:56 OF 22:00/i)
  }
  assert.deepEqual(summary.errors,[])
  console.log('PASS')
}finally{
  await b.close()
  await writeFile(resolve(out,'live.json'),JSON.stringify(summary,null,2)+'\n')
}
