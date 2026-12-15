// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/helm84')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
import {pathToFileURL} from 'node:url'
const load=file=>import(pathToFileURL(resolve(file)).href)
const [{startEncounter},{step},{encodeBattle,decodeBattle}]=await Promise.all(['planner.js','sim.js','single-check.js'].map(load))
const seed=Number(process.env.SEED||6),start=Number(process.env.START||412)
const state=startEncounter(seed,true,0,true,'crossing')
for(let n=0;n<start;n++){step(state)}
const raw=encodeBattle(state,[[0,'crossing',1]])
assert.equal(decodeBattle(raw).state.time,start)
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),seed,time:start,steps:[],issues:[],errors:[]}
try{
const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1})
  p.setDefaultTimeout(120000)
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(value=>localStorage.setItem('abyss.single.1',value),raw)
  await p.reload()
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=()=>p.clock.fastForward(150)
  const act=name=>p.locator('[data-act="'+name+'"]:visible').last()
  async function click(el){
    const r=await el.boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,'Control clipped: '+el)
    assert.ok(await el.evaluate(e=>{
      const r=e.getBoundingClientRect()
      return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }),'Control obscured: '+el)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await tick()
  }
  const paused=()=>p.isVisible('[data-act=pause].active')
  const key=async k=>{await p.keyboard.press(k);await tick()}
  summary.viewport={width,height}
  await click(act('continueBattle'))
  await tick()
  if(await act('chart').isVisible() && await p.isVisible('#sea'))await click(act('chart'))
  const baseline=!!process.env.BASELINE
  const capture=async(name,limit)=>{
    await p.mouse.move(1,1)
    await tick()
    const row=await p.evaluate(()=>{
      const speed=document.querySelector('#speedVal'),section=speed.closest('section')
      const head=section.querySelector('.dial-head'),label=head.querySelector('.ordered')
      const r=label.getBoundingClientRect(),box=section.getBoundingClientRect()
      const ticks=section.querySelector('.increments')
      const marker=ticks.offsetWidth?parseFloat(getComputedStyle(ticks,'::before').left)*28/ticks.offsetWidth:null
      return {marker,clock:document.querySelector('#clock').innerText,actual:speed.innerText,label:label.innerText,compact:document.querySelector('#helm').classList.contains('compact'),
        fits:r.right<=box.right&&r.bottom<=box.bottom&&r.left>=speed.getBoundingClientRect().right&&r.height>0&&section.scrollHeight<=section.clientHeight+1}
    })
    console.log(name,row)
    summary.steps.push({name,...row})
    await p.screenshot({path:resolve(out,name+'.png')})
    assert.equal(row.compact,width>=1100&&['compact','pump'].includes(name))
    assert.equal(row.actual,'5 kn')
    assert.ok(row.fits)
    if(!baseline&&!row.compact)assert.ok(Math.abs(row.marker-(name==='pump'?4:5))<.1,'Speed marker misplaced')
    if(!baseline)assert.equal(row.label,'Set 16 kn\n'+limit)
    assert.ok(await paused())
  }
  await capture('drive','Drive Max 5')
  if(width>=1100)await key('h')
  await capture('compact','Drive Max 5')
  await key('b')
  await capture('pump','Pump Max 4')
  await key('b')
  if(width>=1100)await key('h')
  await capture('restored','Drive Max 5')
  assert.deepEqual(summary.errors,[])
}finally{
  await b.close()
  await writeFile(resolve(out,'helm.json'),JSON.stringify(summary,null,2)+'\n')
}
