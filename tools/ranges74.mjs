// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/ranges74')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
import {pathToFileURL} from 'node:url'
const load=file=>import(pathToFileURL(resolve(file)).href)
const [{startEncounter},{step},{encodeBattle,decodeBattle}]=await Promise.all(['planner.js','sim.js','single-check.js'].map(load))
const state=startEncounter(145,true,0,true,'crossing')
for(let n=0;n<426;n++){step(state)}
const raw=encodeBattle(state,[[0,'crossing',1]])
assert.equal(decodeBattle(raw).state.time,426)
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),seed:145,time:426,steps:[],issues:[],errors:[]}
try{
const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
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
  async function check(label,clock,stopped){
    const data=await p.evaluate(()=>({
      clock:document.querySelector('#clock').innerText.slice(0,5),
      rate:document.querySelector('[data-rate].active')?.dataset.rate,
      tags:Array.from(document.querySelectorAll('#formationLabels [data-ship]'),e=>{
        const r=e.getBoundingClientRect()
        return {id:e.dataset.ship,text:e.innerText,clickable:r.width>0&&r.height>0&&!e.disabled&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),fits:e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1}
      })
    }))
    assert.equal(data.clock,clock)
    assert.equal(data.rate,'1')
    assert.equal(await paused(),stopped)
    assert.equal(await mode.getAttribute('aria-pressed'),'true')
    assert.deepEqual(data.tags.map(t=>t.id).sort(),['G1','G2','G3'])
    const rows=state.battle.convoy.members.map(({id,name,x,y})=>{
      const tag=data.tags.find(t=>t.id===id)
      const expected=(Math.hypot(x-state.x,y-state.y)/1000).toFixed(2)
      const actual=tag.text.match(/\b(\d+\.\d{2})\s*km\b/i)?.[1]
      if(actual!==expected||!tag.text.toLowerCase().includes(name.toLowerCase())||!tag.clickable||!tag.fits)
        summary.issues.push({label,name,expected,...tag})
      return {...tag,x,y,expected,actual}
    })
    summary.steps.push({label,clock,stopped,sable:{x:state.x,y:state.y},rows})
    console.log(label,rows.map(v=>v.id+' '+v.actual+'/'+v.expected))
    if(stopped)await p.screenshot({path:resolve(out,label+'.png')})
  }
  await click(act('continueBattle'))
  await click(act('external'))
  await p.waitForSelector('#sea:visible')
  await click(act('convoy'))
  await click(mode)
  await tick()
  await check('opening','07:06',true)
  await p.keyboard.press('Space')
  for(let n=1;n<=5;n++){
    await p.clock.fastForward(1000)
    step(state)
    await check('live-'+n,'07:'+String(6+n).padStart(2,'0'),false)
  }
  await key('Space')
  await check('paused','07:11',true)
  assert.deepEqual(summary.errors,[])
  assert.deepEqual(summary.issues,[])
}finally{
  await b.close()
  await writeFile(resolve(out,'ranges.json'),JSON.stringify(summary,null,2)+'\n')
}
