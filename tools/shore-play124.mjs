// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/shore-play124')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import {encodeBattle,decodeBattle} from '../single-check.js'
const state=startEncounter(9,false,0,true,'ocean112','manual')
const start=process.env.EARLY?60:179
while(state.time<start&&!state.result)step(state)
const raw=encodeBattle(state,[[0,'ocean112',0,'manual']])
assert.equal(decodeBattle(raw).state.time,start)
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),errors:[]}
try{
  const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(15000)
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
  const shot=name=>p.screenshot({path:resolve(out,name+'.jpg'),quality:80})
  const read=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s)
    return {
      clock:q('#clock').innerText,rate:q('[data-rate].active').dataset.rate,
      helm:['heading','speed','depth'].map(id=>q('#'+id).value),
      event:q('[data-act=watchEvent]').innerText,enabled:!q('[data-act=watchEvent]').disabled,
      strip:q('#watchLine').innerText
    }
  })
  await click(act('continueBattle'))
  await click(act('chart'))
  await p.mouse.move(1,1)
  await tick()
  const first=summary.first=await read()
  await shot('station')
  console.log(first)
  if(process.env.EARLY){
    assert.equal(first.clock,'01:00 / 22:00')
    await key('w')
    summary.review=await p.innerText('#stationReview')
    await shot('review')
    assert.match(summary.review,/Miss.*Set 16 kn.*Pass/s)
    await click(act('stationSpeed'))
    summary.after=await read()
    assert.equal(summary.after.helm[1],'16')
    assert.match(summary.after.event,/Pass/)
    assert.ok(await paused())
    await click(p.locator('[data-rate="32"]:visible'))
    await key('Space')
    for(let i=0;i<40&&!await paused();i++)await p.clock.fastForward(500)
    summary.check=await read()
    assert.match(summary.check.clock,/03:00/)
    assert.ok(!await p.isVisible('#reviewTime'))
    await shot('passed')
  }else{
    assert.equal(first.clock,'02:59 / 22:00')
    assert.ok(await paused())
    const done=()=>p.isVisible('#reviewTime')
    if(process.env.BASELINE){
      assert.equal(first.enabled,false)
      await key('Space')
      for(let i=0;i<4&&!await done();i++)await p.clock.fastForward(1000)
      assert.ok(await done())
      summary.result=await p.innerText('#panel')
      await shot('result')
      assert.match(summary.result,/03:00 OF 22:00/i)
    }else{
      assert.ok(first.enabled)
      const review=async()=>{
        assert.ok(await p.isVisible('#stationReview'))
        const dialog=await p.locator('#panel').evaluate(el=>({
          focus:document.activeElement.dataset.act,text:el.innerText,
          overflow:[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]
        }))
        assert.equal(dialog.focus,'close')
        assert.deepEqual(dialog.overflow,[0,0])
        return dialog
      }
      await click(act('watchEvent'))
      await shot('review')
      summary.review=await review()
      await click(p.locator('#panel [data-act=close]'))
      assert.ok(!await p.isVisible('#stationReview'))
      assert.ok(await paused())
      assert.deepEqual(await read(),first)
      summary.cancelUnchanged=true
      await key('w')
      assert.deepEqual(await review(),summary.review)
      summary.reopened=true
      await click(act('handover'))
      assert.ok(!await p.isVisible('#stationReview'))
      assert.ok(await paused())
      const after=summary.handover=await read()
      await shot('handover')
      console.log(after)
      assert.equal(after.clock,first.clock)
      assert.deepEqual(after.helm,first.helm)
      assert.match(await p.innerText('body'),/Both holds 210 s/i)
      await click(act('changeLane'))
      summary.passage=await p.innerText('#passageReview')
      console.log(summary.passage)
      await shot("compare")
      assert.equal(after.strip.match(/210\s+s/ig)?.length,2)
      assert.equal(summary.passage.match(/hold 210\s+s/ig)?.length,2)
      assert.match(summary.passage,/19:13/)
      await click(act("autoPassage"))
      summary.guide=await read()
      console.log(summary.guide)
      assert.equal(summary.guide.clock,first.clock)
      assert.equal(summary.guide.helm[1],'16')
      assert.ok(await paused())
      await key('Space')
      for(let i=0;i<6&&!await done();i++){
        if(await paused())await key('Space')
        await p.clock.fastForward(1000)
        if((await p.innerText('#clock')).slice(0,5)>'03:00')break
      }
      assert.ok(!await done())
      if(!await paused())await key('Space')
      summary.pastDue=await read()
      assert.ok(summary.pastDue.clock.slice(0,5)>'03:00')
      for(let i=0;i<12&&!await done();i++){
        await click(p.locator('[data-rate="32"]:visible'))
        if(await paused())await p.keyboard.press('Space')
        for(let j=0;j<24&&!await paused()&&!await done();j++)await p.clock.fastForward(1000)
      }
      assert.ok(await done())
      summary.result=await p.innerText('#panel')
      await shot('result')
      assert.match(summary.result,/Sable returned/i)
      assert.match(summary.result,/19:13 OF 22:00/i)
      const row=p.locator('#reviewLog button').filter({hasText:/02:59.*surrendered/i})
      await row.scrollIntoViewIfNeeded()
      await click(row)
      assert.equal(await p.inputValue('#reviewTime'),'179')
      await click(p.locator('#retryMoment'))
      assert.ok(await paused())
      summary.retry=await read()
      await shot('retry')
      assert.equal(summary.retry.clock,first.clock)
      assert.deepEqual(summary.retry.helm,first.helm)
      assert.equal(summary.retry.event,first.event)
      assert.equal(summary.retry.enabled,true)
      await key('w')
      assert.deepEqual(await review(),summary.review)
    }
  }
  assert.deepEqual(summary.errors,[])
  console.log('PASS')
}finally{
  await b.close()
  await writeFile(resolve(out,'live.json'),JSON.stringify(summary,null,2)+'\n')
}
