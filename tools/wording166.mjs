// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core166/words'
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
  await p.addInitScript(()=>{
    const ctx=CanvasRenderingContext2D.prototype,write=ctx.fillText,reset=ctx.setTransform
    window.chartWords=new Set()
    ctx.setTransform=function(...args){
      if(this.canvas.id==='map')window.chartWords.clear()
      return reset.apply(this,args)
    }
    ctx.fillText=function(t,...args){
      if(this.canvas.id==='map')window.chartWords.add(t)
      return write.call(this,t,...args)
    }
  })
  const shot=async name=>{
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.screenshot({path:out+'/'+name+'.jpg',quality:65})
    const modal=await p.isVisible('#panel')
    const text=await p.innerText(modal?'#panel':'body')
    const chart=modal?[]:await p.evaluate(()=>Array.from(window.chartWords))
    log.steps.push({name,text,chart})
  }
  const act=key=>click('[data-act='+key+']')
  const key=async k=>{await p.keyboard.press(k);await tick(250)}
  await p.evaluate(()=>localStorage.setItem('options',JSON.stringify({assist:false})))
  await p.reload()
  await act('ocean')
  await tick(250)
  if(!await p.isVisible('[data-act=pause].active'))await key('Space')
  await shot('departure')
  await act('chart')
  await shot('chart')
  assert.match(await p.innerText('#mission'),/Norwegian Sea/i)
  await act('brief')
  assert.ok(await p.isVisible('#panel'))
  await shot('brief')
  await key('Escape')
  assert.ok(!await p.isVisible('#panel'))
  await key('q')
  assert.ok(await p.isVisible('#passageReview'))
  await shot('routes')
  await key('Escape')
  assert.ok(!await p.isVisible('#panel'))
  assert.ok(await p.isVisible('#map'))
  await shot('return')
  assert.deepEqual(log.errors,[])
  if(!out.endsWith('/before')){
    const words=log.steps.map(step=>step.text+' '+step.chart.join(' ')).join(' ')
    assert.doesNotMatch(words,/north passage|outer reach|hold locked|north centre|compare passages/i)
    assert.match(words,/East exit/i)
    assert.match(words,/West exit/i)
  }
  log.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
