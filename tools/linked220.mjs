// Run BUILD=../Abyss-0.219.0.html node tools/linked220.mjs before testing dist.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BUILD?.endsWith('Abyss-0.219.0.html')??false
const out=process.env.OUT||'docs/evidence/core220/'+(baseline?'before':'play')
await mkdir(out,{recursive:true})
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const log={viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:b.version(),steps:[],errors:[]}
try{
  const p=await b.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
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
  const act=key=>click('[data-act='+key+']')
  await act('ocean')
  await tick(250)
  if(!await p.isVisible('[data-act=pause].active'))await p.keyboard.press('Space')
  await act('chart')
  assert.match(await p.innerText('#mission'),/Norwegian Sea/i)
  await p.evaluate(()=>document.fonts.ready)
  const graph=p.locator('#aheadGraph')
  const read=()=>p.evaluate(()=>({
    clock:document.querySelector('#clock').innerText,
    orders:Object.fromEntries(['heading','speed','depth'].map(k=>[k,document.getElementById(k).value]))
  }))
  log.start=await read()
  const key=async k=>{await p.keyboard.press(k);await tick(200)}
  // Home has an empty label. The visible ring is a pseudo-element.
  const marker=()=>p.locator('#profileMark').evaluate(el=>{
    const rect=el.getBoundingClientRect(),ring=getComputedStyle(el,'::before')
    if(!el.checkVisibility()||ring.display==='none'||ring.content==='none')return null
    const radius=parseFloat(ring.width)/2
    return {x:rect.x+parseFloat(ring.left)+radius,y:rect.y+parseFloat(ring.top)+radius,
      radius,label:el.textContent}
  })
  async function shot(name,seconds,exterior=false){
    await tick(350)
    assert.ok(await p.isVisible('[data-act=pause].active'))
    assert.deepEqual(await read(),log.start)
    assert.equal(await p.isVisible('#sea'),exterior)
    assert.ok(await p.isVisible('#map'))
    assert.equal(await graph.isVisible(),seconds!==null)
    if(seconds!==null)assert.equal(await graph.getAttribute('aria-valuenow'),String(seconds))
    const map=await p.locator('#map').boundingBox()
    const selection=seconds===null?null:await p.innerText('#depthAhead div:last-child strong')
    if(!baseline){
      const ring=await marker()
      ;(log.markers??={})[name]=ring
      if(name==='end'||name==='closed')assert.equal(ring,null,name)
      else{
        assert.ok(ring&&ring.radius>0,name)
        const {x,y,radius}=ring
        assert.ok(x>=map.x+radius&&x<=map.x+map.width-radius,name)
        assert.ok(y>=map.y+radius&&y<=map.y+map.height-radius,name)
        assert.equal(ring.label,name==='full'||name==='inset'?'+6:00':name==='ahead'?'+0:35':'',name)
      }
    }
    console.log(name,map,selection)
    await p.screenshot({path:out+'/'+name+'.jpg',quality:90})
    log.steps.push({name,map,selection,seconds,exterior})
  }
  await act('local')
  await act('center')
  for(let i=0;i<8;i++)await act('in')
  await key('y')
  await graph.focus()
  await key('End')
  await shot('full',360)
  for(let i=0;i<6;i++)await act('in')
  await graph.focus()
  await key('End')
  await shot('end',360)
  await key('Home')
  await shot('home',0)
  for(let i=0;i<35;i++)await p.keyboard.press('ArrowRight')
  await shot('ahead',35)
  await key('v')
  await graph.focus()
  await key('End')
  await shot('inset',360,true)
  await key('y')
  await shot('closed',null,true)
  if(!baseline){
    // Return to the saved chart at the original zoom. Use the recorded 35 s
    // point as a pointer target after resetting keyboard inspection to Now.
    await key('v')
    await key('y')
    await graph.focus()
    await key('Home')
    assert.equal(await graph.getAttribute('aria-valuenow'),'0')
    const {x,y}=log.markers.ahead
    await p.mouse.move(x-100,y)
    await tick(200)
    await p.mouse.move(x,y)
    await tick(200)
    log.hover={ring:await marker(),seconds:await graph.getAttribute('aria-valuenow'),...await read()}
    assert.equal(log.hover.seconds,'35')
    assert.deepEqual(log.hover.ring,log.markers.ahead)
    await key('ArrowRight')
    await p.mouse.move(x-100,y)
    await tick(200)
    log.keyboardAfterHover=await graph.getAttribute('aria-valuenow')
    assert.equal(log.keyboardAfterHover,'36')
    assert.deepEqual(await read(),log.start)
    await key('y')
    assert.equal(await marker(),null)
    assert.deepEqual(await read(),log.start)
  }
  assert.deepEqual(log.errors,[])
  if(!baseline&&!process.env.OUT){
    const prior=JSON.parse(await readFile('docs/evidence/core220/before/report.json','utf8'))
    assert.deepEqual(log.viewport,prior.viewport)
    assert.deepEqual(log.start,prior.start)
    assert.deepEqual(log.steps,prior.steps)
  }
  log.passed=true
}finally{
  await b.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
