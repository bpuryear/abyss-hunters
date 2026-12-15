// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/helm125')
const baseline=process.env.BASELINE==='1'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import {encodeBattle,decodeBattle} from '../single-check.js'
const state=startEncounter(9,false,0,true,'ocean112','manual')
const start=179
while(state.time<start&&!state.result)step(state)
const raw=encodeBattle(state,[[0,'ocean112',0,'manual']])
assert.equal(decodeBattle(raw).state.time,start)
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),errors:[]}
try{
  const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(15000)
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
  await key('w')
  await click(act('handover'))
  summary.steps=[]
  async function check(name,folded,auto,capture=false){
    const state=await p.evaluate(()=>{
      const q=s=>document.querySelector(s)
      const buttons=['course','guide','foldGuide','watchHelm'].filter(a=>{
        const el=q('[data-act='+a+']')
        return el&&el.getClientRects().length&&getComputedStyle(el).visibility==='visible'
      }).map(a=>{
        const el=q('[data-act='+a+']')
        const r=el.getBoundingClientRect()
        return {rect:[r.x,r.y,r.width,r.height],act:a,label:el.innerText,usable:!el.disabled&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),overflow:[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]}
      })
      return {stripTop:q('#watchLine').getBoundingClientRect().y,clock:q('#clock').innerText,helm:['heading','speed','depth'].map(id=>q('#'+id).value),
        event:q('[data-act=watchEvent]').innerText,folded:q('#game').classList.contains('folded'),buttons}
    })
    summary.steps.push({name,...state})
    console.log(name,state.buttons.map(b=>b.act),state.helm,state.event)
    if(capture)await shot(name)
    assert.equal(state.clock,'02:59 / 22:00')
    assert.ok(await paused())
    assert.equal(state.folded,folded)
    assert.deepEqual(state.buttons.map(b=>b.act),[baseline?(folded?'foldGuide':'course'):'watchHelm'])
    const button=state.buttons[0]
    assert.ok(button.usable&&button.overflow.every(n=>n<=1))
    if(baseline)assert.match(button.label,auto?/Release/i:/North.*16 kn/i)
    else{
      assert.match(button.label,auto?/^Release Auto/i:/^Auto North · 16 kn/i)
      assert.match(button.label,auto?/Keep 017° · 16 kn/i:/Direct to passage/i)
      assert.deepEqual(button.rect,summary.steps[0].buttons[0].rect,"Helm control shifted")
    }
    assert.match(state.event,auto?/Auto.*16 kn.*19:13/is:/Manual/i)
    return state
  }
  for(const folded of [false,true]){
    if(folded)await key('o')
    const label=folded?'folded':'chart'
    const before=await check(label,folded,false)
    await click(act('changeLane'))
    assert.ok(await p.isVisible('#passageReview'))
    await click(p.locator('#panel [data-act=close]'))
    assert.ok(!await p.isVisible('#passageReview'))
    const restored=await check(label+'-closed',folded,false,true)
    assert.deepEqual(restored,before)
    const control=act(restored.buttons[0].act)
    await click(control)
    const guided=await check(label+'-auto',folded,true,true)
    assert.deepEqual(guided.helm,['17','16','38'])
    await click(control)
    const released=await check(label+'-manual',folded,false)
    assert.deepEqual(released.helm,guided.helm)
    if(!baseline&&folded){await key('a');summary.keyboard=true}
    else await click(control)
    assert.deepEqual(await check(label+'-restored',folded,true),guided)
    await click(control)
    // Release keeps the current setpoints. Restore the departure orders explicitly.
    for(const [id,keys] of [["heading",19],["speed",-7]]){
      const slider=p.locator("#"+id)
      for(let i=0;i<Math.abs(keys);i++)await slider.press(keys>0?"ArrowRight":"ArrowLeft")
    }
    await tick()
    assert.deepEqual(await check(label+"-departure",folded,false),before)
  }
  assert.deepEqual(summary.errors,[])
  console.log('PASS')
}finally{
  await b.close()
  await writeFile(resolve(out,'live.json'),JSON.stringify(summary,null,2)+'\n')
}
