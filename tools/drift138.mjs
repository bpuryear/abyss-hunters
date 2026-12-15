// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {encodeBattle} from '../single-check.js'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'docs/evidence/core138/'+(process.env.BASELINE==='1'?'old':'new'))
const body=await readFile(process.env.BUILD||(process.env.BASELINE==='1'?'../Abyss-0.137.0.html':'dist/Abyss.html'))
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  for(const speed of [0,9]){
  const s=startEncounter(1987,false,0,true,'ocean112','manual')
  order(s,'speed',speed)
  while(s.time<24)step(s)
  assert.equal(s.speed,speed)
  assert.equal(s.depth,38)
  const raw=encodeBattle(s,[[0,'ocean112',0,'manual'],[0,'speed',speed]])
  const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(120000)
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),raw)
  await p.goto('http://localhost/play')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  await p.locator('[data-act=continueBattle]').click()
  await p.keyboard.press('v')
  await p.waitForSelector('#sea:visible')
  await p.clock.fastForward(1800)
  const clip={x:350,y:60,width:630,height:450}
  const snap=()=>p.screenshot({clip})
  const before=await snap()
  await p.clock.fastForward(500)
  const after=await snap()
  assert.ok(before.equals(after),'Paused view drifted')
  await p.keyboard.press('Space')
  const frames=[]
  const fps=process.env.CLIP?20:4
  for(let i=0;i<fps*4;i++){
    await p.clock.fastForward(1000/fps)
    if(i<fps-1)continue
    if(fps===4&&i>=12)break
    const name=speed+'-'+String(i+1-fps).padStart(2,'0')
    const clock=await p.innerText('#clock')
    assert.ok(clock.startsWith('00:'+Math.floor(24+(i+1)/fps)),clock)
    const image=await snap()
    await writeFile(resolve(out,name+'.png'),image)
    frames.push({name,clock,hash:createHash('sha256').update(image).digest('hex')})
    console.log(name,clock)
  }
  summary.steps.push({speed,raw,frames,fps})
  await p.close()
  }
  assert.deepEqual(summary.errors,[])
  summary.pass=true
}finally{
  await b.close()
  await writeFile(resolve(out,'drift.json'),JSON.stringify(summary,null,2)+'\n')
}
