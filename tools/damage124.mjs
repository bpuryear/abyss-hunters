// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'docs/evidence/core124/damage')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {encodeBattle,decodeBattle} from '../single-check.js'
assert.ok(body.includes('No restart assumed'))
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),errors:[],cases:[]}
async function check(seed){
  const state=startEncounter(seed,false,0,true,'ocean112','auto')
  order(state,'depth',0)
  while(state.time<75&&!state.result)step(state)
  const raw=encodeBattle(state,[[0,'ocean112',0,'auto'],[0,'depth',0]])
  assert.deepEqual(decodeBattle(raw).state,state)
  const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(300000)
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(raw=>localStorage.setItem('abyss.single.1',raw),raw)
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
  const shot=name=>p.screenshot({path:resolve(out,name+'.jpg'),quality:80})
  await click(act('continueBattle'))
  await click(act('chart'))
  await p.mouse.move(1,1)
  await tick()
  assert.ok(await paused())
  assert.equal(await p.innerText('#clock'),'01:15 / 22:00')
  await key('d')
  await p.waitForSelector('#damageSheet .lens button[data-deck]:enabled',{timeout:30000})
  await tick()
  const view=await p.locator('#panel').evaluate(panel=>{
    const controls=[...panel.querySelectorAll('button,.sheetHold,.holdRule,.detailRow')].filter(e=>e.clientWidth)
    const clipped=controls.filter(e=>{
      const r=e.getBoundingClientRect()
      return e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1||
        r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1
    }).map(e=>e.innerText)
    const blocked=controls.filter(e=>{
      if(!e.matches('button:enabled'))return false
      const r=e.getBoundingClientRect()
      return !e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }).map(e=>e.innerText)
    return {clipped,blocked,overflow:[panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight],
      hold:panel.querySelector('.sheetHold').innerText,crew:panel.querySelector('.sheetLine').innerText}
  })
  summary.cases.push({seed,...view})
  console.log(seed,view)
  await shot('watch-'+seed)
  assert.deepEqual(view.clipped,[])
  assert.deepEqual(view.blocked,[])
  assert.deepEqual(view.overflow,[0,0])
  assert.match(view.hold,/Repair would end 02:15/)
  assert.match(view.hold,seed===3?/Recall.*beyond 900 m/i:/Relief.*within 900 m/i)
  assert.match(view.hold,seed===3?/Current orders · 1459 m · meets order/i:/Current orders · 1459 m · misses order/i)
  assert.match(view.hold,seed===3?/Repair now · 722 m · misses order/i:/Repair now · 722 m · meets order/i)
  await click(p.locator('[data-detail=hull]'))
  assert.equal(await p.isVisible('#damageSheet'),false)
  await key('d')
  assert.match(await p.innerText('.sheetHold'),/Repair ends 02:15/)
  await p.close()
}
try{
  for(const seed of [3,12])await check(seed)
  assert.deepEqual(summary.errors,[])
  summary.passed=true
}finally{
  await b.close()
  await writeFile(resolve(out,'damage.json'),JSON.stringify(summary,null,2)+'\n')
}
