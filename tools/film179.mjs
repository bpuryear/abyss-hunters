// Replay the opening frame of the archived core85 patrol at normal speed.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle,encodeBattle} from '../single-check.js'
import {startEncounter} from '../planner.js'
import {order} from '../sim.js'

const fixture='docs/evidence/core85/checkpoint85.txt'
const archived=decodeBattle(await readFile(fixture,'utf8'))
const inputs=archived.inputs.filter(row=>row[0]===0)
const state=startEncounter(archived.state.battle.c.seed,false,0,true,inputs[0][1])
for(const [,key,value] of inputs.slice(1))order(state,key,value)
const raw=encodeBattle(state,inputs)
assert.ok(decodeBattle(raw).state.battle.wake.run)
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core179/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viewport={width:1280,height:720}
const log={fixture,viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),frames:[],errors:[]}
try{
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),raw)
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  await p.locator('[data-act=continueBattle]').evaluate(el=>el.click())
  const layout=()=>p.evaluate(()=>({
    label:document.querySelector('[data-act=fold]').textContent,
    expanded:document.querySelector('[data-act=fold]').getAttribute('aria-expanded'),
    panel:!!document.querySelector('#battle').offsetWidth,
    map:!!document.querySelector('#map').offsetWidth,
    sea:!!document.querySelector('#sea').offsetWidth
  }))
  log.initial=await layout()
  await p.keyboard.press('v')
  await p.waitForSelector('#sea:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const tick=ms=>p.clock.fastForward(ms)
  await tick(500)
  const video=process.env.VIDEO==='1',fps=video?15:1
  const encoder=video&&spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),
    '-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-threads','2','-pix_fmt','yuv420p','-crf','24',
    '-movflags','+faststart',out+'/departure.mp4'],{stdio:['pipe','ignore','inherit']})
  const done=encoder&&once(encoder,'close')
  let elapsed=0
  try{
    assert.ok(await p.isVisible('[data-act=pause].active'))
    for(let i=0;i<=4*fps;i++){
      const t=i/fps,ms=Math.round(1000*t)+(video&&i?1:0)
      if(i===1)await p.keyboard.press('Space')
      if(i)await tick(ms-elapsed)
      elapsed=ms
      const still=[0,1,2,4].includes(t)
      if(!still&&!video)continue
      const jpg=await p.screenshot({type:'jpeg',quality:65})
      if(encoder&&!encoder.stdin.write(jpg))await once(encoder.stdin,'drain')
      if(still){
        const clock=await p.innerText('#clock'),mode=await p.getAttribute('#watch','data-mode')
        assert.equal(clock.slice(0,5),'00:0'+t)
        assert.equal(mode,'event')
        assert.ok(await p.isVisible('#wakeRun'))
        await writeFile(out+'/'+t+'.jpg',jpg)
        log.frames.push({t,ms,clock,mode,bytes:jpg.length})
      }
    }
  }finally{
    if(encoder){
      encoder.stdin.end()
      const [code]=await done
      assert.equal(code,0)
      log.video={fps,frames:4*fps+1}
    }
  }
  if(!process.env.BUILD){
    await p.keyboard.press('Space')
    log.closed=await layout()
    for(const name of ['opened','closedAgain','chart']){
      await p.keyboard.press(name==='chart'?'v':'o')
      await tick(125)
      log[name]=await layout()
    }
    assert.equal(log.closed.panel,false)
    assert.equal(log.closed.expanded,'false')
    assert.equal(log.opened.panel,true)
    assert.equal(log.opened.expanded,'true')
    assert.deepEqual(log.closedAgain,log.closed)
    assert.deepEqual(log.chart,log.initial)
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
