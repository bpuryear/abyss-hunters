// Real requestAnimationFrame cadence, not display presentation or M2 certification.
// node tools/fleet-frames.mjs --smoke --model=type42 --build=dist/Abyss.html
// node tools/fleet-frames.mjs --hardware --model=nimitz --warmup=10 --seconds=60
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {parseArgs} from 'node:util'
import {chromium} from 'playwright-core'

const flag={type:'boolean'},str={type:'string'}
const {values:opt}=parseArgs({options:{smoke:flag,hardware:flag,build:str,model:str,warmup:str,seconds:str}})
assert.notEqual(!!opt.smoke,!!opt.hardware,'Choose exactly one of --smoke or --hardware')
const {build='dist/Abyss.html',model='type42'}=opt
const seconds=Number(opt.seconds??(opt.smoke?3:60)),warmup=Number(opt.warmup??(opt.smoke?0:10))
assert.ok(Number.isInteger(seconds)&&seconds>=2&&Number.isInteger(warmup)&&warmup>=0&&seconds+warmup<=1200)
const body=await readFile(build),viewport={width:1440,height:900}
const executablePath=process.env.CHROME??(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':'/usr/bin/chromium')
const browser=await chromium.launch({executablePath,headless:!!opt.smoke,
  args:opt.smoke?['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']:[]})
try{
  const url='http://localhost/Abyss.html',errors=[]
  const page=await browser.newPage({viewport,deviceScaleFactor:1,offline:true})
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await page.addInitScript(model=>{
    document.addEventListener('webglcontextlost',()=>{window.contextLost=true},true)
    // Check the actual naval root in the sea camera after each render.
    window.__THREE_DEVTOOLS__=new EventTarget()
    window.__THREE_DEVTOOLS__.addEventListener('observe',({detail:r})=>{
      if(!r.isWebGLRenderer||r.domElement.id!=='sea')return
      const render=r.render
      r.render=function(scene,camera){
        const result=render.apply(this,arguments)
        if(camera.isPerspectiveCamera){
          const ship=scene.children.filter(m=>m.visible&&m.userData.naval===model)
            .sort((a,b)=>a.position.distanceToSquared(camera.position)-b.position.distanceToSquared(camera.position))[0]
          window.shipCenter=ship?.position.clone().project(camera).toArray()
        }
        return result
      }
    })
  },model)
  await page.goto(url)
  const use=s=>page.locator(s+':visible').last().press('Enter')
  await use('[data-act=settings]')
  await page.selectOption('#quality','high')
  await use('[data-act=close]')
  await use('#newPatrol')
  await use('[data-act=planner]')
  await use('[data-mission=drill]')
  const label=await page.locator('#transitHull').evaluate((select,value)=>
    [...select.options].find(o=>o.value===value)?.textContent.split(' · ')[0],'transit-'+model)
  assert.ok(label,'Unknown transit model '+model)
  await page.selectOption('#transitHull','transit-'+model)
  await use('#advancedPlan')
  await page.fill('#encounterNumber','4')
  await use('#advancedPlan')
  await use('[data-act=launchPlan]')
  await page.waitForSelector('#game.patrolShell')
  await page.keyboard.press('Space')
  await page.waitForSelector('[data-act=pause].active')
  if(!await page.isVisible('#game.exterior #sea'))await page.keyboard.press('v')
  await use('#contactToggle')
  const row=page.locator('#unitList [data-unit=P5]')
  assert.ok((await row.innerText()).includes(label))
  await row.press('Enter')
  if(await page.isVisible('#patrolDesk'))await page.keyboard.press('Escape')
  await page.waitForSelector('#game.exterior #sea:visible')
  const info=await page.evaluate(()=>{
    const gl=document.querySelector('#sea').getContext('webgl2')
    const ext=gl.getExtension('WEBGL_debug_renderer_info')
    return {renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),userAgent:navigator.userAgent,
      quality:JSON.parse(localStorage.getItem('options')).quality}
  })
  assert.equal(info.quality,'high')
  assert.ok(info.renderer,'Unknown WebGL renderer')
  if(opt.smoke)assert.match(info.renderer,/swiftshader/i)
  else assert.doesNotMatch(info.renderer,/swiftshader|llvmpipe|softpipe|software|basic render|lavapipe|warp/i)
  const {times,clockStart,clockEnd,center}=await page.evaluate(async ({label,warmup,seconds})=>{
    const gl=document.querySelector('#sea').getContext('webgl2')
    const pause=document.querySelector('[data-act=pause]'),clock=document.querySelector('#clock')
    const frame=()=>new Promise(requestAnimationFrame)
    await document.fonts.ready
    let hidden=false
    document.addEventListener('visibilitychange',()=>{hidden=true})
    pause.click()
    const start=await frame(),times=[]
    let clockStart
    do{
      window.shipCenter=null
      const now=await frame()
      if(hidden||document.hidden||window.contextLost||gl.isContextLost()||pause.classList.contains('active')||
        document.querySelector('dialog[open]')||!document.querySelector('#game.exterior [data-rate="1"].active'))
        throw Error('Interrupted trial. Check focus, pause, rate, exterior and WebGL context.')
      if(!document.querySelector('#watch span').textContent.includes(label)||!window.shipCenter?.every(v=>Math.abs(v)<1))
        throw Error('Lost exterior subject '+label)
      if(now-start<warmup*1000)continue
      clockStart??=clock.textContent
      times.push(now)
    }while(!times.length||times.at(-1)-times[0]<seconds*1000)
    return {times,clockStart,clockEnd:clock.textContent,center:window.shipCenter}
  },{label,warmup,seconds})
  assert.deepEqual(errors,[])
  assert.notEqual(clockStart,clockEnd,'Simulation clock stalled')
  const gaps=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
  assert.ok(gaps[0]>0)
  const percentile=p=>gaps[Math.ceil(p*gaps.length)-1]
  // Count callbacks in every complete rolling second (t, t+1000].
  let worstRollingFPS=Infinity,right=0
  for(let i=0;times[i]+1000<=times.at(-1);i++){
    while(times[right+1]<=times[i]+1000)right++
    worstRollingFPS=Math.min(worstRollingFPS,right-i)
  }
  const elapsedMs=times.at(-1)-times[0]
  console.log(JSON.stringify({mode:opt.smoke?'smoke (correctness only)':'hardware',build,
    sha256:createHash('sha256').update(body).digest('hex'),viewport,...info,model,label,
    scenario:'Coastal drill 4, exterior P5',center,clockStart,clockEnd,warmupSeconds:warmup,
    elapsedMs,callbacks:gaps.length,meanFPS:gaps.length*1000/elapsedMs,worstRollingFPS,
    p50Ms:percentile(.5),p95Ms:percentile(.95),p99Ms:percentile(.99),maxMs:gaps.at(-1)}))
}finally{await browser.close()}
