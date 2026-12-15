// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core175/play'
await mkdir(out,{recursive:true})
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const log={viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:b.version(),steps:[],errors:[]}
try{
  const p=await b.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error'){console.log(m.text());log.errors.push(m.text())}});await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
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
    await p.screenshot({path:out+'/'+name+'.jpg',quality:92,style:'#photoTools{visibility:hidden!important}'})
    log.steps.push(name)
  }
  const act=key=>click('[data-act='+key+']')
  await p.evaluate(()=>localStorage.setItem('options',JSON.stringify({assist:false})))
  await p.reload()
  if(process.env.MONITOR){
    await p.evaluate(()=>localStorage.setItem('options',JSON.stringify({assist:false,volume:0})))
    await p.reload()
    assert.match(await p.getAttribute('[data-act=mute]','aria-label'),/Volume 0/)
    await act('mute')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'volume')
    await p.keyboard.press('Escape')
  }
  await act('ocean')
  await tick(250)
  const paused=()=>p.isVisible('[data-act=pause].active')
  const pause=async()=>{if(!await paused())await p.keyboard.press('Space')}
  await pause()
  await act('chart')
  assert.match(await p.innerText('#mission'),/Norwegian Sea/i)
  await click('#toggleAhead')
  const depth=p.locator('#depth')
  await depth.press('End')
  await depth.blur()
  await tick(125)
  assert.equal(await depth.inputValue(),'220')
  assert.ok(await p.isVisible('#aheadGraph svg'))
  assert.ok(await p.isVisible('#helmColumn'))
  const read=()=>p.evaluate(()=>{
    const text=sel=>document.querySelector(sel).innerText
    const clock=text('#clock').slice(0,5)
    const [minute,second]=clock.split(':').map(Number)
    const warning=document.querySelector('#clearance')
    return {warning:warning.hidden?'':warning.innerText,hint:text('#hintText'),clock,t:60*minute+second,depth:text('#depthVal'),helm:text('#helmColumn'),
      alert:text('#aheadAlert'),cursor:text('#depthAhead div:last-child strong'),
      profile:[...document.querySelectorAll('#depthAhead output')].map(el=>el.innerText)}
  })
  log.ordered=await read()
  assert.equal(log.ordered.t,0)
  const match=log.ordered.alert.match(/^Grounding · \+(\d+):(\d+)$/)
  assert.ok(match,log.ordered.alert)
  const due=log.predicted=60*Number(match[1])+Number(match[2])
  assert.ok(due>1&&due<=360)
  assert.equal(log.ordered.profile[2],'0 m')
  await click('[data-rate="8"]')
  const advance=async n=>{
    if(await paused())await p.keyboard.press('Space')
    for(let i=0;i<n;i++)await tick(1000)
    await pause()
  }
  await advance(Math.floor((due-1)/8))
  await click('[data-rate="1"]')
  let left=due-1-(await read()).t
  if(left>0)await advance(left)
  if(process.env.MONITOR){
    await click('#toggleAhead')
    await p.keyboard.press('u')
    await click('[data-listen=hull]')
    const capture=async name=>{
      const text=await p.innerText('#listening')
      const {t,depth,helm,warning}=await read()
      log[name]={t,depth,helm,warning,monitor:text}
      assert.equal(t,name==='approach'?72:73)
      assert.match(text,/Volume 0/)
      await shot(name)
    }
    await capture('approach')
    assert.match(log.approach.monitor,/<1 m clear/)
    await advance(1)
    await capture('contact')
    assert.match(log.contact.monitor,/Grounded/)
    await p.keyboard.press('Escape')
    assert.ok(!await p.isVisible('#listening'))
  }else{
    await act('external')
    await p.waitForFunction(()=>document.querySelector('#game.exterior')&&document.querySelector('#sea').width>300,null,{polling:200})
    await tick(500)
    await tick(300)
    async function capture(name,t,grounded){
      const record=log[name]=await read()
      assert.equal(record.t,t)
      assert.equal(record.helm.includes('Grounded'),grounded)
      await p.keyboard.press('p')
      await tick(300)
      assert.ok(await p.isVisible('#photoTools'))
      assert.match(await p.innerText('#subject'),/sable/i)
      for(const angle of ['free','beam']){
        if(angle!=='free')await p.selectOption('#orbit',angle)
        await tick(400)
        await tick(300)
        await shot(name+'-'+angle)
      }
      await p.keyboard.press('Escape')
      await tick(200)
      assert.ok(await paused())
      assert.equal((await read()).t,t)
    }
    assert.equal(due,73)
    if(process.env.MOTION){
      await click('#toggleAhead')
      await tick(250)
      const encoder=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','12','-i','-',
        '-pix_fmt','yuv420p','-c:v','libx264','-threads','2','-crf','17','-movflags','+faststart',out+'/dive.mp4'],
        {stdio:['pipe','ignore','inherit']})
      const done=once(encoder,'close')
      try{
        for(let i=0;i<168;i++){
          if(i===60){
            await depth.press('Home')
            await depth.blur()
            assert.equal(await depth.inputValue(),'0')
          }
          if(await paused())await p.keyboard.press('Space')
          await tick(Math.floor((i+1)*1000/12)-Math.floor(i*1000/12))
          if(i%12===11){
            const {t,depth,helm}=await read()
            log.steps.push({t,depth,helm})
          }
          const frame=await p.screenshot({type:'jpeg',quality:93})
          if(!encoder.stdin.write(frame))await once(encoder.stdin,'drain')
        }
      }finally{
        encoder.stdin.end()
        assert.equal((await done)[0],0)
      }
      assert.ok(log.steps.some(row=>row.helm.includes('Grounded')))
      assert.ok(!log.steps.at(-1).helm.includes('Grounded'))
    }else{
      await capture('approach',72,false)
      await advance(1)
      await capture('contact',73,true)
      await advance(4)
      await capture('scrape',77,true)
      await depth.press('Home')
      await depth.blur()
      await tick(125)
      assert.equal(await depth.inputValue(),'0')
      await advance(6)
      await capture('dispersal',83,false)
      await advance(3)
      await capture('recovery',86,false)
    }
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
