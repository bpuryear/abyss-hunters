// Sample a real browser run at fixed simulation-clock intervals.
// Playback is accelerated. This does not measure rendering speed.
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','3','-i','pipe:0','-an','-threads','1','-preset','veryfast','-c:v','libx264','-crf','21','-pix_fmt','yuv420p','docs/evidence/core166/patrol.mp4'],{stdio:['pipe','ignore','inherit']})
const finished=once(ff,'close')
try{
  const p=await b.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({path:resolve('dist/Abyss.html'),contentType:'text/html'}):r.abort())
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const click=async selector=>{
    const r=await p.locator(selector+':visible').boundingBox()
    assert.ok(r,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.clock.fastForward(125)
  }
  async function sample(n=1){
    const frame=await p.screenshot({type:'jpeg',quality:87})
    for(let i=0;i<n;i++)if(!ff.stdin.write(frame))await once(ff.stdin,'drain')
  }
  await p.evaluate(()=>localStorage.setItem('options',JSON.stringify({assist:false})))
  await p.reload()
  await click('[data-act=ocean]')
  await click('[data-act=chart]')
  const pause=async value=>{
    if(await p.isVisible('[data-act=pause].active')!==value)await p.keyboard.press('Space')
  }
  await pause(true)
  await sample(4)
  await click('#surveyStations button:has-text("Sonar")')
  await click('[data-rate="4"]')
  await pause(false)
  for(let i=0;i<13;i++){
    await p.clock.fastForward(250)
    await sample()
  }
  await pause(true)
  await click('#openReports')
  assert.match(await p.innerText('#reportRows'),/Sonar/)
  await sample(5)
  await click('[data-sheet=Sonar]')
  await sample(5)
  await click('#closeReports')
  await p.keyboard.press('q')
  await sample(6)
  await p.keyboard.press('Escape')
  await sample(4)
  assert.deepEqual(errors,[])
}finally{
  ff.stdin.end()
  await b.close()
  const [code]=await finished
  if(code)process.exitCode=code
}
