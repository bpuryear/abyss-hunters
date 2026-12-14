// BUILD=dist/Abyss.html OUT=results/frames45 SCENE=convoy QUALITY=default node tools/frames45.mjs
// Repeat with SCENE=sub or QUALITY=high|balanced|adaptive|economy. Run one browser at a time on an idle host.
// Optional SAMPLES=30 WARMUP=10 to collect more gaps after the initial resize.
// Frame callback intervals include browser scheduling. They are not GPU timings.
import {chromium} from 'playwright-core'
import {resolve,basename} from 'node:path'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {cpus,arch,release,platform,availableParallelism,loadavg} from 'node:os'
import assert from 'node:assert/strict'

const started=Date.now(),viewport={width:1280,height:720}
const samples=Number(process.env.SAMPLES??10),warmup=Number(process.env.WARMUP??4)
assert.ok(Number.isSafeInteger(samples)&&samples>0,'SAMPLES must be a positive integer')
assert.ok(Number.isSafeInteger(warmup)&&warmup>=0,'WARMUP must be a nonnegative integer')
const scene=process.env.SCENE||'convoy'
const quality=process.env.QUALITY||(process.env.ECO==='1'?'economy':'default')
assert.ok(['default','high','balanced','adaptive','economy'].includes(quality))
assert.ok(['convoy','sub'].includes(scene))
assert.ok(['0','1'].includes(process.env.ECO??'0'))
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const body=await readFile(build),sha256=createHash('sha256').update(body).digest('hex')
const out=resolve(process.env.OUT||'results/frames45')
await mkdir(out,{recursive:true})
const path=resolve(out,scene+'-'+quality+'.json')
const limit=name=>readFile('/sys/fs/cgroup/'+name,'utf8').then(s=>s.trim()).catch(()=>null)
const args=['--enable-unsafe-swiftshader','--use-angle=swiftshader']
const executablePath=process.env.CHROME||'/usr/bin/chromium'
const env={node:process.version,platform:platform(),release:release(),arch:arch(),cpu:cpus()[0].model,
  parallelism:availableParallelism(),cpuMax:await limit('cpu.max'),memoryMax:await limit('memory.max'),
  loadBefore:loadavg(),executablePath,args}
const browser=await chromium.launch({executablePath,args})
try{
  env.chromium=browser.version()
  const page=await browser.newPage({viewport,deviceScaleFactor:1})
  page.setDefaultTimeout(90000)
  const errors=[],warnings=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{
    if(m.type()==='error')errors.push(m.text())
    if(m.type()==='warning')warnings.push(m.text().slice(0,300))
  })
  const url='http://localhost/play'
  await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await page.goto(url)
  const act=key=>page.locator('[data-act='+key+']:visible').last()
  await act('settings').click()
  let effectiveQuality
  if(await page.isVisible('#quality')){
    if(quality!=='default')await page.selectOption('#quality',quality)
    effectiveQuality=await page.inputValue('#quality')
  }else{
    assert.notEqual(quality,'adaptive','This build has no adaptive quality')
    if(quality==='economy')await page.check('#eco')
    if(quality==='high')await page.check('#nativeWater')
    effectiveQuality=await page.isChecked('#eco')?'economy':await page.isChecked('#nativeWater')?'high':'balanced'
  }
  if(quality!=='default')assert.equal(effectiveQuality,quality)
  const eco=effectiveQuality==='economy'
  await act('close').click()
  await act('ocean').evaluate(button=>{
    button.click()
    document.querySelector('[data-act=pause]').click()
  })
  await page.waitForSelector('#sea:visible')
  if(scene==='convoy')await act('convoy').click()
  const subject=await page.innerText('#watch')
  assert.match(subject,scene==='convoy'?/watching fjord/i:/watching sable/i)
  await page.waitForSelector('[data-act=pause].active')
  const sample=await page.evaluate(async count=>{
    await document.fonts.ready
    const canvas=document.querySelector('#sea'),gl=canvas.getContext('webgl2')
    const ext=gl.getExtension('WEBGL_debug_renderer_info')
    const renderer=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
    const pause=document.querySelector('[data-act=pause]'),clock=document.querySelector('#clock')
    const frames=[]
    pause.click()
    // One more timestamp than intervals, including warmup.
    for(let i=0;i<=count;i++){
      const t=await new Promise(requestAnimationFrame)
      frames.push({t,now:performance.now(),width:canvas.width,height:canvas.height,clock:clock.textContent,paused:pause.classList.contains('active')})
    }
    pause.click()
    return {renderer,frames,contextLost:gl.isContextLost(),width:canvas.width,height:canvas.height,
      origin:performance.timeOrigin,subjectEnd:document.querySelector('#watch').textContent}
  },warmup+samples)
  const gaps=sample.frames.slice(1).map(({t},i)=>t-sample.frames[i].t)
  const warmupMs=gaps.slice(0,warmup),frameMs=gaps.slice(warmup)
  const sorted=frameMs.slice().sort((a,b)=>a-b)
  const sampleMs=frameMs.reduce((a,b)=>a+b,0)
  const medianMs=(sorted[Math.floor((samples-1)/2)]+sorted[Math.floor(samples/2)])/2
  const p95Ms=sorted[Math.ceil(samples*.95)-1] // nearest rank
  const summary={sampleMs,meanMs:sampleMs/samples,medianMs,p95Ms,maxMs:sorted.at(-1),fps:1000*samples/sampleMs}
  env.loadAfter=loadavg()
  const report={build:basename(build),sha256,scene,eco,quality,effectiveQuality,subject,viewport,env,started:new Date(started).toISOString(),
    durationMs:Date.now()-started,...sample,samples,warmup,warmupMs,frameMs,summary,warnings,errors}
  await writeFile(path,JSON.stringify(report,null,2)+'\n')
  console.log(path,sha256,sample.renderer,report.durationMs,summary)
  assert.deepEqual(errors,[])
  assert.match(sample.renderer,/swiftshader/i)
  assert.equal(sample.contextLost,false)
  // The 1280×720 viewport contains a 1280×510 sea canvas above the helm.
  const last=sample.frames.at(-1)
  if(effectiveQuality==='adaptive'){
    const initial=sample.frames.find(f=>f.width<=1080)
    assert.ok(initial&&last.width<initial.width,'Expected a downshift below the initial live adaptive cap')
  }else assert.equal(last.width,eco?480:1280)
  assert.ok(sample.frames.every(f=>f.width>0&&f.height>0))
  assert.ok(sample.frames.every(f=>!f.paused)&&sample.frames.at(-1).clock!==sample.frames[0].clock)
  assert.ok(sample.subjectEnd.toUpperCase().includes(scene==='convoy'?'FJORD':'SABLE'))
  assert.ok(frameMs.every(n=>n>0))
}finally{await browser.close()}
