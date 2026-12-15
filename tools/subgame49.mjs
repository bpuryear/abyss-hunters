// BUILD=dist/Abyss.html OUT=results/subgame49 node tools/subgame49.mjs
// MISS=1 node tools/subgame49.mjs leaves every live beat unanswered.
// PARTIAL=1 answers two of the three beats.
// Exercise the packaged Echo arcade UI using only controls and visible feedback.
import {chromium} from 'playwright-core'
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const miss=process.env.MISS==='1',partial=!miss&&process.env.PARTIAL==='1'
const out=resolve(process.env.OUT||(miss?'results/subgame49-miss':partial?'results/subgame49-partial':'results/subgame49'))
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const errors=[],samples=[]
try{
  const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>errors.push(e.stack||e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01T00:00:00Z')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.mouse.move(2,2)
  await p.clock.pauseAt(new Date(+now+60000))
  // Observe the public chart's actual draw calls, including the latest path
  // before the estimate caption. Do not read game state or change the drawing.
  await p.evaluate(()=>{
    const ctx=document.querySelector('#map').getContext('2d')
    let lines=0,lastStroke=0
    const observe=(name,record)=>{
      const original=ctx[name].bind(ctx)
      ctx[name]=(...args)=>{record(...args);return original(...args)}
    }
    observe('setTransform',()=>{window.runSegments=null})
    observe('beginPath',()=>{lines=0})
    observe('lineTo',()=>{lines++})
    observe('stroke',()=>{lastStroke=lines})
    observe('fillText',label=>{if(label==='RUN · ESTIMATE')window.runSegments=lastStroke})
  })
  const press=q=>p.locator(q+':visible').last().evaluate(b=>{
    if(b.disabled)throw Error('Disabled control: '+b.innerText)
    b.click()
  })
  const click=name=>press('[data-act='+name+']')
  const rate=()=>p.getAttribute('[data-rate].active','data-rate')
  const score=async n=>{
    assert.equal(await p.locator('#notes b').count(),3)
    assert.equal(await p.locator('#notes b.hit').count(),n)
    assert.ok((await p.textContent('#notes')).startsWith(n+'/3'))
    assert.ok((await p.getAttribute('#notes','aria-label')).startsWith(n+' of 3'))
    assert.equal(await p.getAttribute('#wakeBenefit','role'),'status')
  }
  async function capture(name){
    const sample=await p.evaluate(name=>{
      const node=q=>document.querySelector(q)
      const live=!!node('#wakeRun').getClientRects().length
      const controls=live?['#wakeTitle','#notes','#beatMeter','#wakeBenefit','#echoTrack','[data-act=beat]']:[]
      const clipped=controls.filter(q=>{
        const el=node(q),r=el.getBoundingClientRect()
        return !r.width||!r.height||r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight||
          el.scrollWidth>el.clientWidth+1||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      })
      return {name,clock:node('#clock').textContent,chart:node('#sea').hidden,live,
        segments:window.runSegments,notes:node('#notes').getAttribute('aria-label'),
        text:node(live?'#wakeRun':'#wakeResult').innerText,clipped}
    },name)
    samples.push(sample)
    await p.screenshot({path:resolve(out,name+'.png')})
    console.log(sample)
    assert.deepEqual(sample.clipped,[],name+' timing controls clipped or covered')
    assert.deepEqual(errors,[])
    return sample
  }

  await click('ocean')
  await click('pause')
  await p.waitForSelector('#sea:visible')
  await click('chart')
  await click('loadout')
  await press('#wakePanel [data-card="1"]')
  await press('[data-rate="32"]')
  await click('pause')
  assert.equal(await rate(),'32')
  await click('fire')
  assert.equal(await rate(),'1','Echo must restore normal time from compressed chart play')
  assert.ok(await p.isVisible('#echoTrack'))
  await score(0)
  await click('pause')
  assert.ok(await p.isDisabled('[data-act=beat]'))
  await p.keyboard.press('f')
  await score(0)
  await click('pause')
  const duration=Number((await p.innerText('#wakeTitle')).match(/Echo.*?(\d+)s/i)?.[1])
  assert.ok(duration>=18&&duration<=36)
  let earned=0,expired=0,wasReady=false
  for(let second=1;second<=duration;second++){
    await p.clock.fastForward(1000)
    if(second===duration)break
    assert.ok(await p.isVisible('#wakeRun'),'Timing panel ended early at '+second)
    if(second===Math.floor(duration/2)){
      const state=await capture('chart')
      assert.ok(state.chart)
      assert.equal(state.segments,second,'Chart must draw only the elapsed segments')
    }
    const ready=await p.isVisible('[data-act=beat].ready')
    if(miss){
      await score(0)
      // Read the first frame after each bright band closes. A mark that
      // appears only when the following sweep starts is already too late.
      if(wasReady&&!ready){
        expired++
        const marks=Array(3).fill('next').fill('miss',0,expired)
        assert.deepEqual(await p.locator('#notes b').evaluateAll(nodes=>nodes.map(b=>b.className)),marks)
        assert.equal(await p.getAttribute('#notes','aria-label'),'0 of 3 beats earned. '+marks.join(', '))
        assert.deepEqual(await p.locator('#notes b.miss').allTextContents(),Array(expired).fill('×'))
        assert.equal(await p.getAttribute('#wakeRun','data-beat'),'miss')
        assert.equal(await p.innerText('[data-act=beat]'),'Missed')
        assert.ok(await p.isDisabled('[data-act=beat]'))
        assert.equal(await p.innerText('#wakeBenefit'),expired===1?'Both needed to hold':'Contact lost')
        await capture('expired-'+expired)
      }
      wasReady=ready
      continue
    }
    if(!ready||partial&&earned===2)continue
    if(earned===0)await capture('ready')
    if(earned===1){
      await p.keyboard.press('w')
      await p.waitForSelector('#sea:visible')
      await p.clock.fastForward(32)
      await capture('sonar')
    }
    await p.keyboard.press('f')
    await score(++earned)
    assert.equal(await p.getAttribute('#wakeRun','data-beat'),'hit')
    assert.ok(await p.isDisabled('[data-act=beat]'))
    await p.keyboard.press('f')
    await score(earned)
    await capture('beat-'+earned)
    if(earned===2)await click('chart')
  }
  assert.equal(earned,miss?0:partial?2:3)
  assert.equal(expired,miss?3:0)
  assert.ok(await p.isHidden('#wakeRun'))
  assert.equal(await p.evaluate(()=>window.runSegments),null,'Chart kept the completed estimate')
  await click('external')
  await p.clock.fastForward(32)
  assert.ok(await p.isVisible('#wakeResult'))
  assert.match(await p.innerText('#wakeResult'),miss?/Miss.*Echo · 0\/3 · Lost contact/:
    partial?/Damaged.*Echo · 2\/3 · Track held/:/Objective complete.*Echo · 3\/3 · Full lock/)
  assert.equal(await p.isVisible('#wakeResult.miss'),miss)
  await capture('aftermath')
  await click('chart')
  for(let i=0;i<5;i++)await p.clock.fastForward(1000)
  await click('external')
  await p.clock.fastForward(32)
  assert.ok(await p.isHidden('#wakeResult'),'Expired feedback still visible')
  assert.deepEqual(errors,[])
  console.log('PASS',build,out)
}finally{
  await browser.close()
  await writeFile(resolve(out,'checks.json'),JSON.stringify({samples,errors},null,2)+'\n')
}
