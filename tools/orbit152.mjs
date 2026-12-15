// WIDTH, HEIGHT, BUILD and OUT override the standalone and capture paths.
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const baseline=process.env.BASELINE==='1'
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'/tmp/orbit152')
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const log={baseline,viewport,browser:browser.version(),sha256:createHash('sha256').update(await readFile(build)).digest('hex'),frames:[],errors:[]}
try{
  const p=await browser.newPage({viewport,deviceScaleFactor:1})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>log.errors.push(e.message))
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  await p.goto(url)
  const click=key=>p.locator('[data-act='+key+']:visible').last().click()
  await p.locator('[data-act=ocean]').evaluate(b=>{
    b.click()
    const pause=document.querySelector('[data-act=pause]')
    if(!pause.classList.contains('active'))pause.click()
  })
  await p.waitForSelector('#sea:visible')
  const capture=async name=>{
    const frame=await p.evaluate(()=>{
      const id=key=>document.getElementById(key)
      const view=key=>document.querySelector('[data-act='+key+']').getAttribute('aria-pressed')
      const label=id('lookDirection')
      return {clock:id('clock').textContent,values:['heading','speed','depth'].map(key=>id(key).value),
        direction:label?.innerText,chart:view('chart'),external:view('external'),
        focused:document.activeElement.dataset.act,visible:!!label?.getClientRects().length}
    })
    log.frames.push({name,...frame})
    await p.screenshot({path:resolve(out,name+'.jpg'),quality:88})
    assert.deepEqual(frame.values,log.frames[0].values)
    assert.equal(frame.clock,log.frames[0].clock)
    return frame
  }
  if(!baseline)await p.waitForSelector('#lookDirection:visible')
  const start=await capture('start')
  await p.mouse.move(465,260)
  await p.mouse.down()
  await p.mouse.move(730,260,{steps:3})
  await p.mouse.up()
  if(!baseline)await p.waitForFunction(text=>document.getElementById('lookDirection').textContent!==text,start.direction)
  await p.waitForTimeout(900)
  const orbit=await capture('orbit')
  if(!baseline){
    const deg=frame=>Number(frame.direction.match(/(\d+)°/)[1])
    assert.ok(Math.abs(deg(start)-274)<=2,'Opening direction must account for heading 036°')
    const diff=(deg(orbit)-deg(start)+360)%360
    assert.ok(diff>65&&diff<115,'Expected a quarter turn, saw '+diff)
    assert.equal(orbit.external,'true')
  }
  await click('wide')
  await capture('wide')
  await p.keyboard.press('v')
  await p.waitForSelector('#sea',{state:'hidden'})
  const chart=await capture('chart')
  if(!baseline){
    assert.equal(chart.chart,'true')
    assert.equal(chart.focused,'chart')
    assert.equal(chart.visible,false)
  }
  await p.locator('[data-act=hulls]').focus()
  await p.keyboard.press('v')
  await p.waitForSelector('#sea:visible')
  const back=await capture('back')
  if(!baseline)assert.equal(back.focused,'external')
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  console.log(log)
  await writeFile(resolve(out,'report.json'),JSON.stringify(log,null,2)+'\n')
  await browser.close()
}
