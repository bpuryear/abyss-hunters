// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/edge74')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
import {pathToFileURL} from 'node:url'
const load=file=>import(pathToFileURL(resolve(file)).href)
const [{startEncounter},{step},{encodeBattle,decodeBattle}]=await Promise.all(['planner.js','sim.js','single-check.js'].map(load))
const state=startEncounter(145,true,0,true,'crossing')
for(let n=0;n<967;n++){step(state)}
const raw=encodeBattle(state,[[0,'crossing',1]])
assert.equal(decodeBattle(raw).state.time,967)
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),seed:145,time:967,steps:[],issues:[],errors:[]}
try{
const width=Number(process.env.WIDTH||1152),height=Number(process.env.HEIGHT||720)
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1})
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
  const mode=act('formation')
  summary.viewport={width,height}
  await click(act('continueBattle'))
  await click(act('external'))
  await p.waitForSelector('#sea:visible')
  await click(act('convoy'))
  await click(mode)
  await click(act('wide'))
  await tick()
  await p.mouse.move(2,2)
  assert.equal(await act('wide').getAttribute('aria-pressed'),'true')
  assert.equal(await mode.getAttribute('aria-pressed'),'true')
  assert.equal(await paused(),true)
  summary.layout=await p.evaluate(()=>{
    const rect=e=>e.getBoundingClientRect().toJSON()
    const box=q=>rect(document.querySelector(q))
    const map=box('#map'),panel=box('#battle'),stage=box('#stage')
    const clock=document.querySelector('#clock').innerText.slice(0,5)
    const tags=Array.from(document.querySelectorAll('#formationLabels [data-ship]'),e=>{
      const r=rect(e)
      return {id:e.dataset.ship,text:e.innerText,r,left:r.left-map.right,right:panel.left-r.right,top:r.top-stage.top,bottom:stage.bottom-r.bottom,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),fits:e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1}
    })
    return {clock,map,panel,stage,tags}
  })
  await p.screenshot({path:resolve(out,'overview.png')})
  console.log(summary.layout.tags.map(({r,...t})=>t))
  assert.equal(summary.layout.clock,'16:07')
  assert.equal(summary.layout.tags.length,3)
  for(const tag of summary.layout.tags){
    const v=state.battle.convoy.members.find(m=>m.id===tag.id)
    tag.range=(Math.hypot(v.x-state.x,v.y-state.y)/1000).toFixed(2)
    if(!tag.text.includes(tag.range)||!tag.hit||!tag.fits||Math.min(tag.left,tag.right,tag.top,tag.bottom)<0)summary.issues.push(tag)
  }
  await click(p.locator('#formationLabels [data-ship=G3]'))
  await tick()
  await p.screenshot({path:resolve(out,'puffin.png')})
  summary.follow={watch:await p.innerText('#watch'),clock:await p.innerText('#clock'),paused:await paused(),large:await act('wide').getAttribute('aria-pressed'),formation:await mode.getAttribute('aria-pressed')}
  console.log(summary.follow,summary.sha256)
  assert.match(summary.follow.watch,/watching puffin/i)
  assert.match(summary.follow.clock,/16:07/)
  assert.equal(summary.follow.paused,true)
  assert.equal(summary.follow.large,'true')
  assert.equal(summary.follow.formation,'false')
  assert.deepEqual(summary.errors,[])
  assert.deepEqual(summary.issues,[])
}finally{
  await b.close()
  await writeFile(resolve(out,'edge.json'),JSON.stringify(summary,null,2)+'\n')
}
