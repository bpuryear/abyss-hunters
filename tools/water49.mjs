// BUILD=../Abyss-0.48.0.html OUT=results/water49old node tools/water49.mjs
// SUBJECT=Bergen runs the same sequence following the second convoy member.
// Five full player views on a stepped browser clock. Not a frame rate benchmark.
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/water49')
const subject=process.env.SUBJECT||'Fjord'
assert.ok(['Fjord','Bergen'].includes(subject))
await mkdir(out,{recursive:true})
const body=await readFile(build)
const hash=data=>createHash('sha256').update(data).digest('hex')
const viewport={width:1280,height:720},quality='economy'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const p=await browser.newPage({viewport,deviceScaleFactor:1})
  p.setDefaultTimeout(90000)
  const errors=[]
  const manifest={sha256:hash(body),chromium:browser.version(),subject,quality,viewport,samples:[],errors}
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01T00:00:00Z')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.locator('[data-act=settings]:visible').click()
  await p.selectOption('#quality',quality)
  assert.equal(await p.inputValue('#quality'),quality)
  await p.locator('[data-act=close]:visible').last().click()
  await p.mouse.move(1,1)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const press=q=>p.locator(q).evaluate(b=>b.click())
  await p.evaluate(()=>{
    document.querySelector('[data-act=ocean]').click()
    document.querySelector('[data-act=pause]').click()
  })
  await p.waitForSelector('#sea:visible')
  await press('[data-act=convoy]')
  if(subject==='Bergen')await press('[data-member=G2]')
  // Render the initial pose before resuming, then leave the HUD in play throughout.
  await p.clock.fastForward(32)
  await press('[data-act=pause]')
  const start=await p.evaluate(()=>performance.now())
  for(let i=0;i<=4;i++){
    if(i)await p.clock.fastForward(250)
    const state=await p.evaluate(start=>{
      const el=q=>document.querySelector(q),sea=el('#sea')
      return {ms:performance.now()-start,clock:el('#clock').textContent.slice(0,5),
        watch:el('#watch').innerText,width:sea.width,height:sea.height,
        playing:!!el('[data-act=external].active')&&!el('[data-act=pause].active')&&el('#photoTools').hidden,
        rate:el('[data-rate].active')?.dataset.rate}
    },start)
    const file=subject+'-'+quality+'-'+i+'.png'
    const png=await p.screenshot({path:resolve(out,file)})
    console.log(file,state)
    manifest.samples.push({file,...state,sha256:hash(png)})
    await writeFile(resolve(out,subject+'-'+quality+'.json'),JSON.stringify(manifest,null,2)+'\n')
    assert.deepEqual(errors,[])
    assert.ok(state.playing&&state.rate==='1')
    assert.ok(state.watch.toLowerCase().includes('watching '+subject.toLowerCase()))
    assert.equal(state.width,480)
    assert.equal(state.ms,250*i)
    assert.equal(state.clock,i===4?'00:01':'00:00')
  }
  assert.equal(new Set(manifest.samples.map(s=>s.sha256)).size,5,'Expected distinct motion frames')
  console.log('PASS',manifest.sha256,out)
}finally{await browser.close()}
