// Reproduce the first-watch orbits from tools/fauna/patrol.mjs. No injected simulation state.
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

const school=process.argv.includes('--school')
const close=process.argv.includes('--close')
const viewport={width:1440,height:900}
const out=process.env.OUT||(school?(close?'results/shoal-close':'results/shoal'):'docs/evidence/core215/play')
const hash=data=>createHash('sha256').update(data).digest('hex')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disk-cache-size=1048576']})
const log={viewport,browser:browser.version(),sha256:hash(body),samples:[],errors:[],
  method:school?'Open Ocean paused orbit, then 1.2 seconds in controlled steps at 1×.':'Open ocean through the UI at 1×. Advance the controlled Chromium clock while running, then compare central scene PNG hashes across two paused seconds. Scene changes include the ocean and boat. Inspect animals separately in captures.'}

async function capture(quality){
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(quality=>localStorage.setItem('options',JSON.stringify({quality})),quality)
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  const paused=()=>p.isVisible('[data-act=pause].active')
  await p.locator('[data-act=ocean]').evaluate(button=>button.click())
  await tick(150)
  await p.waitForSelector('#sea:visible')
  await p.keyboard.press('Space')
  assert.ok(await paused())
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const speed=await p.inputValue('#speed')
  assert.equal(speed,'9')
  const sample=async(name,elapsedMs)=>{
    const clock=await p.innerText('#clock'),angle=await p.innerText('#viewRibbon b')
    const buffer=await p.locator('#sea').evaluate(c=>[c.width,c.height])
    const file=quality+'-'+name+'.jpg'
    const data=await p.screenshot({path:out+'/'+file,quality:school?96:74})
    const item={quality,elapsedMs,clock,angle,paused:await paused(),buffer,file,sha256:hash(data)}
    log.samples.push(item)
    console.log(file,clock,angle,buffer,item.paused)
    assert.deepEqual(buffer,quality==='economy'?[480,300]:[1440,900])
    return item
  }
  await p.mouse.move(720,350)
  await p.mouse.down()
  await tick(1200)
  if(school){
    const poses=close?[[-422,2,'122°']]:
      [[-422,2,'122°'],[358,-62,'034°'],[472,-24,'071°']]
    for(const [dx,dy,bearing] of poses){
      await p.mouse.move(720+dx,350+dy)
      await tick(1200)
      const frame=await sample('herring-'+dx,0)
      assert.equal(frame.angle,bearing)
      assert.ok(frame.paused)
    }
    await p.mouse.up()
    await p.keyboard.press('Space')
    const step=poses.length===1?50:200
    for(let n=1;n<=1200/step;n++){
      await tick(step)
      assert.equal((await sample('swim-'+n,n*step)).paused,false)
    }
    await p.keyboard.press('Space')
    assert.ok(await paused())
    assert.equal(await p.inputValue('#speed'),speed)
    await p.context().close()
    return
  }
  await p.mouse.move(806,362)
  await tick(1200)
  const shoal=await sample('herring',0)
  assert.equal(shoal.angle,'305°')
  await p.mouse.move(304,350)
  await p.mouse.up()
  await tick(1200)
  const pod=await sample('dolphins',0)
  assert.equal(pod.angle,'124°')
  assert.equal(pod.clock,shoal.clock)
  if(quality==='balanced'){
    await p.keyboard.press('Space')
    const live=[]
    for(let i=1;i<=4;i++){
      await tick(500)
      const item=await sample('live-'+i,i*500)
      assert.equal(item.paused,false)
      live.push(item)
    }
    assert.equal(new Set(live.map(x=>x.sha256)).size,live.length)
    assert.notEqual(live.at(-1).clock,pod.clock)
    await p.keyboard.press('Space')
    await tick(1200)
    const held=async()=>({
      paused:await paused(),clock:await p.innerText('#clock'),angle:await p.innerText('#viewRibbon b'),
      scene:hash(await p.screenshot({type:'png',clip:{x:16,y:100,width:1408,height:530}}))
    })
    log.pause=await held()
    await tick(2000)
    log.afterPause=await held()
    assert.ok(log.pause.paused)
    assert.deepEqual(log.afterPause,log.pause)
  }
  assert.equal(await p.inputValue('#speed'),speed)
  await p.context().close()
}
try{
  for(const quality of school?['balanced']:['balanced','economy'])await capture(quality)
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
