// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'docs/evidence/core128/compare'+(process.env.BASELINE?'Old':'New'))
const body=await readFile(process.env.BUILD||(process.env.BASELINE?'../Abyss-0.127.0.html':'dist/Abyss.html'))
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
  async function snapshot(view,phase){
    const review=phase==='review'
    await p.mouse.move(1,1)
    await tick()
    const state=await p.evaluate(()=>{
      const panel=document.querySelector('#panel')
      const buttons=panel.open?panel.querySelectorAll('button'):document.querySelectorAll('[data-act=changeLane]')
      const controls=[...buttons].filter(e=>e.getClientRects().length).map(e=>{
        const r=e.getBoundingClientRect()
        const clipped=r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1||e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1
        return {act:e.dataset.act,label:e.innerText,clipped,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
      })
      return {clock:document.querySelector('#clock').innerText,rate:document.querySelector('[data-rate].active').dataset.rate,
        focus:document.activeElement.dataset.act||document.activeElement.tagName,
        open:panel.open,review:!!panel.querySelector('#passageReview')&&panel.open,
        overflow:panel.open?[panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight]:[],
        lane:document.querySelector('#mainLane').innerText,controls}
    })
    summary.steps.push({view,phase,...state})
    console.log(view,phase,state.focus,state.clock,state.overflow,state.controls.filter(c=>c.clipped||!c.hit))
    if(phase!=='return')await p.screenshot({path:resolve(out,view+'-'+phase+'.jpg'),quality:88})
    assert.equal(state.open,review)
    assert.equal(state.review,review)
    assert.equal(state.clock,summary.steps[0].clock)
    assert.equal(state.lane,summary.steps[0].lane)
    assert.equal(state.rate,'1')
    assert.ok(await paused())
    if(!review)assert.equal(await p.isVisible('#sea'),view==='exterior')
    if(review||phase==='return')assert.equal(state.focus,review?'close':'changeLane')
    assert.ok(state.controls.length>0)
    assert.ok(state.controls.every(c=>!c.clipped&&c.hit))
    assert.ok(state.overflow.every(n=>n<=1))
  }
  await key('Enter')
  await key('Space')
  await p.waitForSelector('#sea:visible')
  await p.clock.fastForward(1800)
  for(const view of ['exterior','chart']){
    if(view==='chart')await key('v')
    await snapshot(view,'start')
    await click(act('changeLane'))
    await snapshot(view,'review')
    await key('Escape')
    await snapshot(view,'return')
  }
  assert.deepEqual(summary.errors,[])
  summary.passed=true
}finally{
  await b.close()
  await writeFile(resolve(out,'live.json'),JSON.stringify(summary,null,2)+'\n')
}
