// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/launch121')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=1280,height=720
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(300000)
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const act=name=>p.locator('[data-act="'+name+'"]:visible').last()
  async function click(el,delay=150){
    const {width,height}=p.viewportSize()
    const r=await el.boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,'Control clipped: '+el)
    assert.ok(await el.evaluate(e=>{
      const r=e.getBoundingClientRect()
      return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }),'Control obscured: '+el)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.clock.fastForward(delay)
  }
  summary.viewport={width,height}
  async function capture(name,clock){
    await p.mouse.move(1,1)
    if(clock)await p.waitForSelector('#damageSheet .lens button[data-deck]:enabled',{timeout:30000})
    const data=await p.locator('#panel').evaluate(panel=>{
      const q=sel=>panel.querySelector(sel)
      const clipped=[...panel.querySelectorAll('button,.sheetHold,.repairChoices')].filter(el=>{
        if(!el.clientWidth)return false
        const r=el.getBoundingClientRect()
        return el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1||
          r.x<0||r.y<0||r.right>innerWidth+1||r.bottom>innerHeight+1
      }).map(e=>e.innerText)
      const step=q('.sheetStep')?.getBoundingClientRect()
      const lens=[...panel.querySelectorAll('.lens button:enabled')].map(el=>{
        const r=el.getBoundingClientRect()
        const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
        const overlapsStep=!!step&&step.left<r.right&&r.left<step.right&&step.top<r.bottom&&r.top<step.bottom
        return {name:el.innerText,clickable:el.contains(hit),overlapsStep}
      })
      return {clipped,lens,open:panel.open,overflow:[panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight],
        drill:q('[data-act="stormDrill"]')?.innerText,live:q('#damageSheet')?.dataset.live,
        crew:q('.sheetLine')?.innerText,hold:q('.sheetHold')?.innerText,choices:q('.repairChoices')?.innerText,
        cancel:q('[data-detail=cancelResume]')?.innerText}
    })
    console.log(name,data)
    summary.steps.push({name,...data})
    await p.screenshot({path:resolve(out,name+'.jpg'),quality:88})
    assert.ok(data.open)
    assert.deepEqual(data.clipped,[])
    assert.deepEqual(data.overflow,[0,0])
    if(!clock)return assert.ok(data.drill)
    assert.ok(data.lens.length>=2,'Both deck controls must be enabled')
    for(const button of data.lens){
      assert.ok(button.clickable,button.name+' has an obscured centre')
      assert.ok(!button.overlapsStep,button.name+' overlaps Step')
    }
    assert.equal(data.live,'false')
    assert.ok(data.crew.includes(clock))
    assert.ok(data.hold)
    if(name==='damage'){
      assert.match(data.choices,/21:33/)
      assert.match(data.choices,/14\s*kn/i)
    }else{
      assert.ok(data.cancel)
      assert.match(data.crew,/1 kit left/i)
      assert.match(data.crew,/60s/i)
    }
  }
  await click(act('planner'))
  await capture('planner')
  await click(act('stormDrill'))
  await capture('damage','04:00')
  await click(p.locator('[data-detail=resume]'))
  assert.equal(await p.isVisible('#damageSheet'),false)
  await p.keyboard.press('d')
  await p.clock.fastForward(150)
  await capture('queued','04:00')
  assert.ok(await p.isVisible('[data-detail=cancelResume]'))
  await click(p.getByRole('button',{name:'Back to helm',exact:true}))
  assert.equal(await p.isVisible('#damageSheet'),false)
  const done=()=>p.isVisible('#reviewTime')
  const paused=()=>p.isVisible('[data-act=pause].active')
  for(let i=0;i<12&&!await done();i++){
    await click(p.locator('[data-rate="32"]:visible'))
    if(await paused())await p.keyboard.press('Space')
    for(let j=0;j<24&&!await paused()&&!await done();j++)await p.clock.fastForward(1000)
  }
  assert.ok(await done())
  summary.result=await p.innerText('#panel')
  await p.screenshot({path:resolve(out,'result.jpg'),quality:88})
  assert.match(summary.result,/Passage cleared/i)
  assert.match(summary.result,/21:33 OF 22:00/i)
  assert.deepEqual(summary.errors,[])
  summary.passed=true
  console.log('PASS',summary.sha256)
}finally{
  await b.close()
  await writeFile(resolve(out,'launch.json'),JSON.stringify(summary,null,2)+'\n')
}
