// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/queued122')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
import {stormDrill,record,decodeBattle,encodeBattle} from '../single-check.js'
import {order,step} from '../sim.js'
const {state,inputs}=stormDrill()
assert.ok(order(state,'repairResume'))
record(inputs,state,'repairResume')
while(state.time<299&&!state.result)step(state)
assert.equal(state.repairing,1)
assert.equal(state.targetSpeed,0)
const raw=encodeBattle(state,inputs),seed=45,start=state.time,baseline=process.env.BASELINE==='1'
assert.deepEqual(decodeBattle(raw).state,state)
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),seed,time:start,raw,baseline,steps:[],errors:[]}
try{
  const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1})
  p.setDefaultTimeout(300000)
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
  await p.mouse.move(1,1)

  await click(act('external'))
  await p.waitForSelector('#sea:visible')
  await click(act('convoy'))
  await click(p.locator('#groupWatch [data-member=G2]'))
  await p.mouse.move(1,1)
  await p.clock.fastForward(1800)
  async function read(name,folded,compact){
    await tick()
    const data=await p.evaluate(()=>{
      const q=sel=>document.querySelector(sel)
      const watch=q('[data-act=watchEvent]')
      const order=q('#speedVal + .ordered span')
      const visible=e=>{
        const range=document.createRange()
        range.selectNodeContents(e)
        const rects=[...range.getClientRects()].filter(r=>r.width>0)
        return rects.length>0&&rects.every(r=>r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&
          [.05,.5,.95].every(f=>e.contains(document.elementFromPoint(r.left+f*r.width,r.top+r.height/2))))
      }
      return {clock:q('#clock').innerText.slice(0,5),camera:q('#watch').innerText,status:watch.innerText,
        actual:q('#speedVal').innerText,ordered:order.innerText,value:q('#speed').value,spoken:q('#speed').getAttribute('aria-valuetext'),
        repair:q('[data-act=repair]').title,folded:q('#game').classList.contains('folded'),compact:q('#helm').classList.contains('compact'),
        visible:[watch.firstElementChild,watch.lastElementChild,order].map(visible)}
    })
    console.log(name,data)
    summary.steps.push({name,...data})
    await p.screenshot({path:resolve(out,name+'.jpg'),quality:85})
    assert.equal(data.clock,state.time===299?'04:59':'05:00')
    assert.match(data.camera,/Bergen/i)
    assert.equal(data.folded,folded)
    assert.equal(data.compact,compact)
    assert.equal(Number(data.value),state.targetSpeed)
    assert.ok(await paused())
    if(!baseline){
      assert.ok(data.visible.every(Boolean))
      assert.match(data.status,/Sable/i)
      if(state.repairing)assert.match(data.ordered,/16\s*kn queued/i)
      else{
        assert.doesNotMatch([data.status,data.ordered,data.spoken,data.repair].join(' '),/queued/i)
        assert.match(data.ordered,/16\s*kn/i)
      }
    }
  }
  await read('open',false,false)
  await key('o')
  await key('h')
  await read('folded',true,true)
  await p.keyboard.press('Space')
  await p.clock.fastForward(1000)
  if(!await paused())await key('Space')
  step(state)
  assert.equal(state.targetSpeed,16)
  assert.equal(state.speed,0)
  await read('complete',true,true)
  assert.deepEqual(summary.errors,[])
  summary.passed=true
  console.log('PASS',summary.sha256)
}finally{
  await b.close()
  await writeFile(resolve(out,'queue.json'),JSON.stringify(summary,null,2)+'\n')
}
