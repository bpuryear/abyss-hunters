// rAF callback cadence only. Observe GPU/CPU, memory and thermals separately.
// node tools/desktop-perf.mjs --smoke --view=chart --out=/tmp/chart.json
// node tools/desktop-perf.mjs --smoke --view=external --quality=economy --seconds=12
// node tools/desktop-perf.mjs --hardware --view=external --warmup=60 --seconds=300
// node tools/desktop-perf.mjs --target --view=external --out=/tmp/m2-1.json
// Repeat with a fresh launch per view and trial. Never mix smoke and hardware data.
import assert from 'node:assert/strict'
import {parseArgs} from 'node:util'
import {readFile,writeFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {platform,release,arch,cpus,totalmem} from 'node:os'
import {chromium} from 'playwright-core'

const string={type:'string'},flag={type:'boolean'}
const {values:opt}=parseArgs({options:{smoke:flag,hideHud:flag,capture:string,hardware:flag,target:flag,view:string,quality:string,build:string,chrome:string,out:string,warmup:string,seconds:string}})
assert.equal([opt.smoke,opt.hardware,opt.target].filter(Boolean).length,1,'Choose exactly one of --smoke, --hardware or --target')
const mode=opt.smoke?'smoke':opt.target?'target':'hardware'
const hud=opt.hideHud?'hidden':'visible'
assert.ok(!(opt.target&&opt.hideHud),'Target certification requires the visible HUD. Use --hardware for hidden comparisons.')
const quality=opt.quality??'high'
assert.ok(quality==='high'||(opt.smoke&&quality==='economy'),'Use high quality or economy for --smoke only')
const view=opt.view??(opt.smoke?'chart':'external')
assert.ok(['chart','external'].includes(view))
const warmup=Number(opt.warmup??(opt.smoke?0:60)),seconds=Number(opt.seconds??(opt.smoke?2:300))
assert.ok(Number.isInteger(warmup)&&warmup>=0&&Number.isInteger(seconds)&&seconds>=2&&warmup+seconds<=1200)
const machine={platform:platform(),kernel:release(),arch:arch(),cpu:cpus()[0].model,logicalCores:cpus().length,ram:totalmem()}
if(opt.target){
  assert.equal(machine.platform,'darwin','Target requires a physical Apple M2 MacBook Pro')
  assert.equal(machine.arch,'arm64')
  assert.equal(machine.cpu,'Apple M2')
  assert.equal(machine.ram,16*1024**3)
  assert.equal(machine.logicalCores,8)
  machine.model=execFileSync('sysctl',['-n','hw.model'],{encoding:'utf8'}).trim()
  machine.os=execFileSync('sw_vers',{encoding:'utf8'}).trim()
  assert.equal(machine.model,'Mac14,7','Expected the 13-inch M2 MacBook Pro')
  assert.ok(warmup===60&&seconds===300,'Target trial requires 60s warmup and 300s sample')
}
const viewport={width:1440,height:900}
const build=opt.build??'dist/Abyss.html'
const body=await readFile(build)
const executablePath=opt.chrome??process.env.CHROME??(platform()==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':'/usr/bin/chromium')
const args=opt.smoke?['--enable-unsafe-swiftshader','--use-angle=swiftshader']:[]
const launch=Date.now()
const browser=await chromium.launch({executablePath,args,headless:!!opt.smoke})
try{
  const page=await browser.newPage({viewport,deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const url='http://localhost/play'
  await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await page.goto(url)
  const act=name=>page.locator('[data-act='+name+']:visible').last()
  await act('settings').click()
  await page.selectOption('#quality',quality)
  assert.equal(await page.inputValue('#quality'),quality)
  await act('close').click()
  await page.click('#newPatrol')
  const ocean=act('ocean')
  assert.match(await ocean.innerText(),/Quick/i)
  await ocean.evaluate(button=>{
    button.click()
    document.querySelector('[data-act=pause]').click()
  })
  await page.waitForSelector('#sea:visible',{timeout:90000})
  await page.waitForSelector('[data-act=pause].active')
  const renderer=await page.evaluate(()=>{
    const gl=document.querySelector('#sea').getContext('webgl2')
    const info=gl.getExtension('WEBGL_debug_renderer_info')
    return info&&gl.getParameter(info.UNMASKED_RENDERER_WEBGL)
  })
  assert.ok(renderer,'Cannot identify WebGL renderer')
  if(!opt.smoke)assert.doesNotMatch(renderer,/swiftshader|llvmpipe|softpipe|software|basic render|lavapipe|warp/i,'Software renderer rejected')
  if(opt.target)assert.match(renderer,/Apple M2\b/)
  if(view==='chart')await act('chart').click()
  await page.waitForSelector('[data-act='+view+'].active',{state:'attached'})
  const chart=view==='chart'
  await page.waitForSelector(chart?'#map':'#sea',{state:'visible'})
  await page.waitForSelector(chart?'#sea':'#map',{state:'hidden'})
  await page.mouse.move(1,1)
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
  const loadMs=Date.now()-launch
  // Suppress paint only. The shell, chart exclusions, event handlers and
  // simulation continue to run. Photo mode would change the camera framing.
  const snapshot=()=>page.evaluate(()=>{
    const el=id=>document.getElementById(id)
    const canvas=el('game').classList.contains('exterior')?el('sea'):el('map')
    const r=canvas.getBoundingClientRect()
    return {view:canvas.id,rect:[r.x,r.y,r.width,r.height],buffer:[canvas.width,canvas.height],
      clock:el('clock').innerText,task:el('patrolTaskNow').innerText,
      helm:['heading','speed','depth'].map(id=>el(id).value),
      quality:JSON.parse(localStorage.getItem('options')).quality}
  })
  const startState=await snapshot()
  assert.equal(startState.clock,'00:00')
  assert.equal(startState.view,view==='chart'?'map':'sea')
  assert.equal(startState.quality,quality)
  assert.ok(startState.task)
  if(opt.hideHud){
    await page.addStyleTag({content:`
      #game > :not(#stage), #game #top > *, #game #stage > :not(#map,#sea){
        opacity:0!important
      }`})
  }
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  assert.deepEqual(await snapshot(),startState)
  if(opt.capture)await page.screenshot({path:opt.capture,quality:88,type:'jpeg'})
  const trial=await page.evaluate(async ({warmup,seconds,view})=>{
    const canvas=document.querySelector('#sea'),gl=canvas.getContext('webgl2')
    const pause=document.querySelector('[data-act=pause]'),clock=document.querySelector('#clock')
    const station=document.querySelector('[data-act='+view+']'),rate=document.querySelector('[data-rate="1"]')
    const raf=()=>new Promise(requestAnimationFrame)
    await document.fonts.ready
    let lost=false,hidden=false
    canvas.addEventListener('webglcontextlost',()=>{lost=true})
    document.addEventListener('visibilitychange',()=>{hidden=true})
    pause.click()
    const start=await raf()
    let t=start
    const runs=[]
    for(const duration of [warmup,seconds]){
      const from=t,clockStart=clock.textContent,gaps=[]
      while(t-from<duration*1000){
        const next=await raf()
        if(hidden||document.hidden||lost||gl.isContextLost()||pause.classList.contains('active')||
          !station.classList.contains('active')||!rate.classList.contains('active')||document.querySelector('dialog[open]'))
          throw Error('Interrupted trial. Check window focus, pause, rate, view and WebGL context.')
        gaps.push(next-t)
        t=next
      }
      runs.push({clockStart,clockEnd:clock.textContent,elapsedMs:t-from,gaps})
    }
    pause.click()
    return {buffer:[canvas.width,canvas.height],warmup:runs[0],sample:runs[1]}
  },{warmup,seconds,view})
  assert.deepEqual(errors,[])
  const {gaps,elapsedMs,clockStart,clockEnd}=trial.sample
  assert.notEqual(clockStart,clockEnd,'Simulation clock did not advance')
  assert.ok(gaps.every(ms=>ms>0))
  const times=[0]
  for(const gap of gaps)times.push(times.at(-1)+gap)
  // Count callbacks in every complete (t,t+1000] window starting on a
  // callback. The count can only fall as a callback leaves the left edge.
  let worstRollingFPS=Infinity,worstStartMs=0,right=0
  for(let i=0;i<times.length&&times[i]+1000<=times.at(-1);i++){
    right=Math.max(i,right)
    while(right+1<times.length&&times[right+1]<=times[i]+1000)right++
    if(right-i<worstRollingFPS){worstRollingFPS=right-i;worstStartMs=times[i]}
  }
  const sorted=[...gaps].sort((a,b)=>a-b)
  const percentile=p=>sorted[Math.ceil(p*gaps.length)-1]
  const summary={callbacks:gaps.length,meanFPS:1000*gaps.length/elapsedMs,worstRollingFPS,worstStartMs,
    p50Ms:percentile(.5),p95Ms:percentile(.95),p99Ms:percentile(.99),worstMs:sorted.at(-1),
    over50ms:gaps.filter(t=>t>50).length,over100ms:gaps.filter(t=>t>100).length,
    overBudget:gaps.filter(t=>t>1000/30).length}
  const report={mode,view,hud,startState,scenario:'Open ocean',quality,viewport,warmupSeconds:warmup,sampleSeconds:seconds,
    started:new Date(launch).toISOString(),loadMs,build,sha256:createHash('sha256').update(body).digest('hex'),
    machine,renderer,executablePath,args,browser:browser.version(),summary,...trial}
  const path=opt.out??'desktop-'+mode+'-'+view+(opt.hideHud?'-hidden':'')+(quality==='high'?'':'-'+quality)+'.json'
  await writeFile(path,JSON.stringify(report)+'\n')
  console.log(path,mode,view,quality,renderer,summary)
  if(opt.target)assert.ok(worstRollingFPS>=30,'Below 30 FPS in at least one rolling second')
}finally{await browser.close()}
