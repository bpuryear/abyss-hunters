// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core170/play'
await mkdir(out,{recursive:true})
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const log={viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:b.version(),steps:[],errors:[]}
try{
  const p=await b.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error'){console.log(m.text());log.errors.push(m.text())}});await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector){
    const el=p.locator(selector+':visible')
    const r=await el.boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=viewport.width+1&&r.y+r.height<=viewport.height+1,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(2,2)
    await tick(125)
  }
  const shot=async name=>{
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.screenshot({path:out+'/'+name+'.jpg',quality:78})
    log.steps.push(name)
  }
  const act=key=>click('[data-act='+key+']')
  log.baseline=process.env.BUILD?.endsWith('Abyss-0.169.0.html')??false
  log.seed=1987
  // Pin only the departure draw so both captures follow identical traffic.
  await p.addInitScript(seed=>{
    const random=crypto.getRandomValues.bind(crypto)
    crypto.getRandomValues=a=>{
      if(a instanceof Uint32Array&&a.length===1){a[0]=seed;return a}
      return random(a)
    }
    window.chartLabels=new Set()
    const fill=CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText=function(label,...args){
      if(this.canvas.id==='map')window.chartLabels.add(String(label))
      return fill.call(this,label,...args)
    }
  },log.seed)
  await p.reload()
  await act('quickCrossing')
  const stale=/Outer reach|North passage/i
  async function capture(name,selector){
    await tick(300)
    await shot(name)
    const clock=await p.innerText('#clock')
    const ui=await p.innerText(selector)
    const labels=await p.evaluate(()=>[...window.chartLabels])
    log[name]={clock,ui,labels}
    assert.match(clock,/^00:00/)
    assert.ok(await p.isVisible('[data-act=pause].active'))
    if(log.baseline)assert.match(ui,stale)
    else assert.doesNotMatch([ui,...labels].join('\n'),stale)
  }
  await capture('chart','#game')
  await p.keyboard.press('q')
  assert.ok(await p.isVisible('#passageReview'))
  await capture('compare','#passageReview')
  await p.keyboard.press('Escape')
  assert.equal(await p.isVisible('#passageReview'),false)
  await act('menu')
  await act('saveBattle')
  log.packet=await p.evaluate(()=>JSON.parse(localStorage.getItem('abyss.single.1')))
  assert.equal(log.packet[1],log.seed)
  assert.deepEqual(log.packet[3][0],[0,'crossing',1])
  await p.reload()
  await act('continueBattle')
  await capture('restored','#game')
  assert.equal(log.restored.clock,log.chart.clock)
  if(!log.baseline){
    assert.deepEqual(log.packet,[5,1987,0,[[0,'crossing',1]],3369428790])
    assert.match(log.restored.ui,/West exit/)
    assert.doesNotMatch(log.chart.ui+log.restored.ui,/Return route changed/)
    assert.match(log.compare.ui,/Switch to East exit/)
    assert.doesNotMatch(log.compare.ui,/Possible finish|Compare passages/)
    await p.keyboard.press('q')
    await act('confirmPassage')
    await capture('switched','#game')
    assert.match(log.switched.ui,/Then stay in the East exit/)
    assert.match(log.switched.ui,/Auto · East exit/)
    assert.match(log.switched.ui,/Return route changed to East exit/)
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
