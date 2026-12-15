// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/view127')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(120000)
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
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
  async function shot(name,view){
    await p.mouse.move(1,1)
    await tick()
    const state=await p.evaluate(()=>{
      const q=s=>document.querySelector(s)
      const bar=q('#watchLine').getBoundingClientRect()
      const lines=[...document.querySelectorAll('#mainLane>*,#alternateLane>*')].map(el=>{
        const range=document.createRange()
        range.selectNodeContents(el)
        const r=range.getBoundingClientRect(),box=el.parentElement.getBoundingClientRect()
        const clipped=r.width===0||r.x<Math.max(0,box.left)-1||r.right>Math.min(innerWidth,box.right)+1||
          r.y<Math.max(0,bar.top)-1||r.bottom>Math.min(innerHeight,bar.bottom)+1||el.scrollWidth>el.clientWidth+1
        return {text:el.innerText,clipped,width:Math.ceil(r.width),available:el.clientWidth}
      })
      return {clock:q('#clock').innerText,view:q('#sea').getClientRects().length?'exterior':q('#map').getClientRects().length?'chart':'other',lines,closed:q('#mainLane').classList.contains('closed')}
    })
    summary.steps.push({name,...state})
    console.log(name,state.clock,state.lines.map(l=>l.text))
    await p.screenshot({path:resolve(out,name+'.jpg'),quality:85})
    assert.equal(state.view,view)
    assert.ok(await paused())
    assert.equal(state.lines.length,4)
    assert.ok(state.lines.every(l=>!l.clipped),JSON.stringify(state.lines))
    assert.equal(state.closed,false)
    return state
  }
  await key('Enter')
  if(!await paused())await key('Space')
  await p.waitForSelector('#sea:visible')
  await p.clock.fastForward(1800)
  const first=await shot('opening','exterior')
  assert.match(first.clock,/^00:00/)
  assert.match(first.lines[0].text,/North/i)
  assert.match(first.lines[1].text,/12:58/)
  if(!process.env.BASELINE)assert.match(first.lines[1].text,/^Clear · closes 12:58–14:32/i)
  await key('v')
  const chart=await shot('chart','chart')
  assert.equal(chart.clock,first.clock)
  assert.deepEqual(chart.lines.map(l=>l.text),first.lines.map(l=>l.text))
  await key('Space')
  for(let i=0;i<6&&await p.innerText('#clock')===chart.clock;i++)await p.clock.fastForward(500)
  await key('Space')
  const before=await shot('before','chart')
  assert.notEqual(before.clock,chart.clock)
  await key('Escape')
  await click(act('quit'))
  await click(act('leaveBattle'))
  assert.ok(await p.evaluate(()=>localStorage.getItem('abyss.single.1')))
  await p.reload()
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await click(act('continueBattle'))
  const after=await shot('restored','chart')
  assert.deepEqual(after,before)
  await key('v')
  await p.waitForSelector('#sea:visible')
  await p.clock.fastForward(1800)
  const sea=await shot('back','exterior')
  assert.equal(sea.clock,before.clock)
  assert.deepEqual(sea.lines.map(l=>l.text),before.lines.map(l=>l.text))
  assert.deepEqual(summary.errors,[])
  summary.passed=true
  console.log('PASS')
}finally{
  await b.close()
  await writeFile(resolve(out,'live.json'),JSON.stringify(summary,null,2)+'\n')
}
