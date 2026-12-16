// BUILD=dist/Abyss.html OUT=results/bridge-patrol node tools/bridge-patrol.mjs
// Optional YEAR=1987 DRAWS=1 selects a different boat and counts submitted triangles.
// Use only the standalone game's interface. Control elapsed time to match frames.
import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {regions} from '../regions.js'

const years=regions.map(r=>r.year)
const year=Number(process.env.YEAR||1943),count=process.env.DRAWS==='1'
assert.ok(years.includes(year))
const viewport={width:1600,height:900},out=process.env.OUT||'results/bridge-patrol'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=b=>createHash('sha256').update(b).digest('hex')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disk-cache-size=1048576']})
const log={viewport,build:hash(body),browser:browser.version(),shots:[],errors:[]}
try{
  const p=await browser.newPage({viewport})
  p.setDefaultTimeout(20000)
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  if(count)await p.addInitScript(()=>{
    const proto=WebGL2RenderingContext.prototype
    const totals=window.artTotals={calls:0,triangles:0}
    for(const key of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
      const old=proto[key]
      proto[key]=function(...args){
        totals.calls++
        if(args[0]===4)totals.triangles+=args[key.startsWith('drawArrays')?2:1]*(key.endsWith('Instanced')?args.at(-1):1)/3
        return old.apply(this,args)
      }
    }
  })
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  const click=q=>p.locator(q+':visible').last().evaluate(b=>b.click())
  const action=k=>click('[data-act="'+k+'"]')
  if(await p.isVisible('#referenceMenu'))await click('#referenceMenu')
  await action('periods')
  if(process.env.YEAR)await click('[data-region="'+years.indexOf(year)+'"]')
  await action('enterPeriod')
  log.theatre=await p.locator('#panel').getByText(new RegExp('^'+year+' · ')).first().innerText()
  if(year===1943)assert.match(log.theatre,/1943 · North Atlantic · T class/)
  else assert.ok(log.theatre.startsWith(year+' · '))
  await click('[data-pick="0"]')
  await click('[data-job="0"]')
  await action('pause')
  await action('external')
  await tick(1200)
  await p.waitForSelector('#sea:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const state=async()=>({
    clock:await p.innerText('#clock'),heading:await p.innerText('#headingVal'),
    depth:await p.innerText('#depthVal'),paused:await p.isVisible('[data-act=pause].active')||await p.isVisible('#photoTools')
  })
  async function shot(name){
    if(count)await p.evaluate(()=>Object.assign(window.artTotals,{calls:0,triangles:0}))
    await tick(1200)
    const file=name+'.jpg'
    const data=await p.screenshot({path:out+'/'+file,quality:Number(process.env.QUALITY||95)})
    const buffer=await p.locator('#sea').evaluate(c=>[c.width,c.height])
    const frame={file,...await state(),buffer,sha256:hash(data)}
    // A paused scene may reuse its previous frame without submitting any work.
    if(count)frame.submitted=await p.evaluate(()=>window.artTotals)
    assert.ok(frame.paused)
    log.shots.push(frame)
    console.log(frame)
  }
  log.initial=await state()
  await shot('patrol')
  await action('photo')
  log.subject=await p.innerText('#subject')
  assert.equal(log.subject,'SABLE')
  await p.selectOption('#orbit','beam')
  await p.mouse.move(800,400)
  await p.mouse.wheel(0,-365)
  await tick(1200)
  await shot('beam')
  await p.mouse.down()
  await p.mouse.move(703,353)
  await p.mouse.up()
  await shot('low')
  await action('keepPhoto')
  assert.deepEqual(await state(),log.initial)
  await p.locator('#heading').press('PageUp')
  await action('pause')
  assert.ok(!(await state()).paused)
  for(let i=0;i<4;i++)await tick(1000)
  await action('pause')
  await shot('turn')
  const [patrol,beam,low,turn]=log.shots
  assert.equal(beam.clock,patrol.clock)
  assert.equal(low.clock,beam.clock)
  assert.notEqual(low.sha256,beam.sha256)
  assert.notEqual(turn.clock,patrol.clock)
  assert.notEqual(turn.heading,patrol.heading)
  assert.equal(turn.depth,patrol.depth)
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
