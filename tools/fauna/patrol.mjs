// Matched first-watch orbits using a controlled clock. No game state injection.
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

const viewport={width:1440,height:900},out=process.env.OUT||'results/fauna/patrol'
const hash=data=>createHash('sha256').update(data).digest('hex')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const log={viewport,browser:browser.version(),builds:{},samples:[],errors:[]}
await mkdir(out,{recursive:true})
async function capture(build,quality){
  const body=await readFile(build==='before'?process.env.BEFORE:process.env.AFTER)
  log.builds[build]=hash(body)
  const page=await browser.newPage({viewport})
  page.on('pageerror',e=>log.errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await page.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await page.addInitScript(quality=>localStorage.setItem('options',JSON.stringify({quality})),quality)
  const now=new Date('2026-01-01')
  await page.clock.install({time:now})
  await page.goto('http://localhost/play')
  await page.clock.pauseAt(new Date(+now+60000))
  await page.locator('[data-act=ocean]').evaluate(button=>button.click())
  await page.clock.fastForward(150)
  await page.waitForSelector('#sea:visible')
  await page.keyboard.press('Space')
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
  await page.mouse.move(720,350)
  await page.mouse.down()
  for(const [x,y] of quality==='economy'?[[720,350],[806,362]]:process.argv.includes('--short')?[[720,350],[304,350]]:[[720,350],[806,362],[932,350],[1052,350],[1180,350],[550,350],[426,350],[304,350],[182,350]]){
    await page.mouse.move(x,y)
    await page.clock.fastForward(1200)
    const clock=await page.innerText('#clock'),angle=await page.innerText('#viewRibbon b')
    const buffer=await page.locator('#sea').evaluate(c=>[c.width,c.height])
    assert.match(await page.innerText('#hintText'),/^PAUSED/)
    assert.deepEqual(buffer,quality==='economy'?[480,300]:[1440,900])
    const file=build+'-'+quality+'-'+x+'.png'
    const data=await page.screenshot({path:out+'/'+file})
    log.samples.push({build,quality,x,y,clock,angle,buffer,file,sha256:hash(data)})
    console.log(file,clock,angle,buffer,log.errors)
  }
  await page.mouse.up()
  await page.close()
}
try{
  for(const quality of ['balanced','economy'])for(const build of ['after','before'])await capture(build,quality)
  assert.deepEqual(log.errors,[])
  assert.equal(new Set(log.samples.map(s=>s.clock)).size,1)
  let changed=0
  for(const sample of log.samples.filter(s=>s.build==='after')){
    const matched=log.samples.find(s=>s.build==='before'&&s.quality===sample.quality&&s.x===sample.x)
    assert.equal(matched.angle,sample.angle)
    if(sample.quality==='economy')assert.equal(matched.sha256,sample.sha256)
    else if(matched.sha256!==sample.sha256){changed++;console.log('Difference at',sample.angle)}
  }
  assert.ok(changed>0)
}finally{
  await browser.close()
  await writeFile(out+'/patrol.json',JSON.stringify(log,null,2)+'\n')
}
