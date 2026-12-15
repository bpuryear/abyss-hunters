// BUILD=dist/Abyss.html OUT=results/practice-soak50 node tools/practice-soak50.mjs
// Fifty timed arcade rounds. Counts cover attached DOM elements only, not retained memory.
import {chromium} from 'playwright-core'
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/practice-soak50')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const samples=[],errors=[],checks={}
try{
  const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>errors.push(e.stack||e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01T00:00:00Z')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))

  // Use pointer input without waiting for animation frames on the frozen clock.
  async function press(selector){
    const button=p.locator(selector+':visible').last()
    await button.waitFor()
    assert.ok(await button.isEnabled(),selector+' disabled')
    const {x,y}=await button.evaluate(el=>{
      const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2
      if(!el.contains(document.elementFromPoint(x,y)))throw Error('Covered control '+el.outerHTML)
      return {x,y}
    })
    await p.mouse.click(x,y)
  }
  const act=name=>press('[data-act='+name+']')
  const drill=name=>press('#practice [data-drill='+name+']')
  const advance=ms=>p.clock.fastForward(ms)
  const chart=()=>p.evaluate(()=>{
    const [m,s]=document.querySelector('#clock').textContent.split(' / ')[0].split(':').map(Number)
    return {seconds:m*60+s,rate:document.querySelector('[data-rate].active')?.dataset.rate,
      paused:document.querySelector('[data-act=pause]').classList.contains('active'),
      chart:document.querySelector('#sea').hidden}
  })
  await act('ocean')
  await p.waitForSelector('#sea:visible')
  await act('chart')
  await press('[data-rate="4"]')
  checks.start=await chart()
  assert.deepEqual(checks.start,{seconds:0,rate:'4',paused:false,chart:true})
  await advance(1000)
  checks.held=await chart()
  assert.deepEqual(checks.held,{...checks.start,seconds:4})
  await act('loadout')
  await act('practice')
  checks.observations=0
  async function inspect(expected){
    const state=await p.evaluate(()=>{
      const root=document.querySelector('#practice'),score=root.querySelector('#practiceScore')
      const r=score.getBoundingClientRect()
      const visible=r.width>0&&r.height>0&&r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&
        score.scrollWidth<=score.clientWidth+1&&score.scrollHeight<=score.clientHeight+1&&
        score.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      return {visible,score:score.innerText,ready:!!root.querySelector('[data-drill=hit].ready'),
        nodes:{page:document.querySelectorAll('*').length,practice:root.querySelectorAll('*').length}}
    })
    assert.deepEqual(await chart(),checks.held,'Chart changed during practice')
    checks.nodes??=state.nodes
    assert.deepEqual(state.nodes,checks.nodes,'Attached DOM element counts changed')
    assert.ok(state.visible,'Score is hidden, clipped or covered')
    assert.equal(state.score,expected+'/3')
    assert.deepEqual(errors,[])
    checks.observations++
    return state.ready
  }

  // Read each stripe from the rendered tape so fresh patterns need no seeded RNG.
  const patterns=['sss','eee','hhh','esh','hsh']
  const labels={s:'No pulse',e:'Early only',h:'✓ Counted'}
  for(let round=1;round<=50;round++){
    await drill(round===1?'start':'new')
    await inspect(0)
    const bands=await p.locator('#practice .tape i').evaluateAll(stripes=>stripes.map(el=>{
      const tape=el.parentElement,r=el.getBoundingClientRect()
      return Math.round(6*(r.x+r.width/2-tape.getBoundingClientRect().x)/tape.clientWidth)
    }))
    assert.equal(bands.length,3)
    assert.ok(bands.every((t,i)=>t>=2&&t<=4&&t!==samples.at(-1)?.bands[i]),'Unchanged or invalid pattern')
    const plan=patterns[(round-1)%patterns.length]
    let elapsed=0,hits=0
    for(const [i,kind] of [...plan].entries()){
      if(kind==='s')continue
      const target=i*6000+(kind==='e'?500:bands[i]*1000)
      await advance(target-elapsed)
      elapsed=target
      assert.equal(await inspect(hits),kind==='h')
      await p.keyboard.press('f')
      if(kind==='h')hits++
      await inspect(hits)
    }
    // Fully skipped rounds exercise expiration of all three sweeps in one frame.
    await advance(18250-elapsed)
    await inspect(hits)
    assert.ok(await p.isVisible('#practice [data-drill=new]'))
    const marks=await p.locator('#practice .sweep span').allInnerTexts()
    assert.deepEqual(marks,[...plan].map(k=>labels[k]))
    samples.push({round,bands,plan,hits,marks})
    if(round%10===0)console.log('Rounds completed',round)
  }
  await act('practiceBack')
  await p.waitForSelector('#wakePanel:visible')
  await advance(1000)
  assert.deepEqual(await chart(),checks.held)
  await act('close')
  await advance(1000)
  checks.resumed=await chart()
  assert.deepEqual(checks.resumed,{...checks.held,seconds:checks.held.seconds+4})
  assert.deepEqual(errors,[])
  checks.pass=true
  console.log('PASS',build,out,checks)
}catch(error){
  checks.failure=error.message
  throw error
}finally{
  await browser.close()
  await writeFile(resolve(out,'checks.json'),JSON.stringify({checks,samples,errors},null,2)+'\n')
}
