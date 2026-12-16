// BUILD=previous.html OUT=/tmp/foam-base node tools/bow-play.mjs
// OUT=/tmp/foam-current node tools/bow-play.mjs
// FILM=1 SHIP=Fjord OUT=/tmp/bow-film node tools/bow-play.mjs
// Optionally set SHIP=Fjord, Bergen or Puffin to inspect just one vessel.
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

const ships=['Fjord','Bergen','Puffin']
if(process.env.SHIP)assert.ok(ships.includes(process.env.SHIP),'Unknown SHIP')
const film=process.env.FILM==='1'
if(film)assert.ok(process.env.SHIP,'Choose one SHIP for the film')
const viewport={width:1440,height:900}
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||(film?'results/bow-film':'results/bow-play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const hash=data=>createHash('sha256').update(data).digest('hex')
const log={viewport,browser:browser.version(),sha256:hash(body),quality:'balanced',runs:[],errors:[],
  method:'Open ocean, Convoy, Follow. Photograph beam, quarter and a forward oblique orbit. Keep view, run four seconds at 1×, pause and repeat the oblique view. Hide the toolbar only in photos.'}

if(film)log.method='Open ocean, Convoy, Follow. Keep the elevated forward orbit, switch to compact helm, run at 1×, hide instruments only in screenshots and sample four seconds at 16 fps.'

async function check(name,id){
  const run={name,id,frames:[]}
  log.runs.push(run)
  const p=await browser.newPage({viewport})
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(()=>localStorage.setItem('options',JSON.stringify({quality:'balanced'})))
  const now=new Date('2026-01-01T00:00:00Z')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  const key=k=>p.keyboard.press(k)
  async function click(selector){
    const target=p.locator(selector+':visible')
    const point=await target.evaluate(el=>{
      const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
      return el.contains(document.elementFromPoint(x,y))?{x,y}:null
    })
    assert.ok(point,selector)
    await p.mouse.click(point.x,point.y)
    await p.mouse.move(2,2)
  }
  const paused=()=>p.evaluate(()=>!!document.querySelector('[data-act=pause].active'))
  const orders=()=>p.evaluate(()=>['heading','speed','depth'].map(k=>document.getElementById(k).value))
  async function sample(angle,seconds=0){
    const photo=angle!=='live'
    const clock=await p.innerText('#clock')
    const frame={angle,clock,paused:await paused(),subject:await p.innerText(photo?'#subject':'#watch'),
      buffer:await p.locator('#sea').evaluate(c=>[c.width,c.height]),file:name.toLowerCase()+'-'+angle+'.jpg'}
    const jpeg=await p.screenshot({path:out+'/'+frame.file,quality:92,style:photo?'#photoTools{visibility:hidden!important}':''})
    frame.sha256=hash(jpeg)
    run.frames.push(frame)
    console.log(frame.file,frame.clock,frame.subject)
    assert.equal(frame.paused,photo)
    assert.equal(clock.slice(0,5),'00:0'+seconds)
    assert.ok(frame.subject.toLowerCase().includes(name.toLowerCase()))
    if(photo)assert.deepEqual(frame.buffer,[1440,900])
    else assert.ok(frame.buffer[0]===1440&&frame.buffer[1]>=600)
    if(!photo)assert.match(frame.subject,/Observing AI/i)
  }
  await click('[data-act=ocean]')
  await tick(150)
  await p.waitForSelector('#sea:visible')
  await key('Space')
  assert.ok(await paused())
  run.start=await orders()
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await key('i')
  await click('[data-inspect='+id+']')
  assert.equal(await p.getAttribute('[data-inspect='+id+']','aria-pressed'),'true')
  run.details=await p.innerText('#memberReport')
  await click('[data-act=followCivilian]')
  await tick(1200)
  await key('p')
  async function bow(angle,seconds){
    // The Bow preset is below water. Drag from Quarter for an elevated view of the stem.
    await p.mouse.move(720,450)
    await p.mouse.down()
    await p.mouse.move(654,465)
    await p.mouse.up()
    await p.mouse.move(2,2)
    await tick(1200)
    assert.equal(await p.inputValue('#orbit'),'free')
    if(!film)await sample(angle,seconds)
  }
  for(const angle of film?['quarter']:['beam','quarter']){
    await p.selectOption('#orbit',angle)
    await tick(1200)
    if(!film)await sample(angle)
  }
  await bow('bow',0)
  await click('[data-act=keepPhoto]')
  await tick(1200)
  assert.ok(await paused())
  if(film){
    await key('h')
    await tick(1200)
    const sea=await p.locator('#sea').boundingBox()
    assert.ok(sea.width>=1280&&sea.height>=720,'Compact exterior required')
    const clip={x:Math.round(sea.x+(sea.width-1280)/2),y:Math.round(sea.y+(sea.height-720)/2),width:1280,height:720}
    const fps=16
    run.fps=fps
    run.clip=clip
    await key('Space')
    assert.ok(!await paused())
    for(let i=0,elapsed=0;i<fps*4;i++){
      const ms=Math.round(1000*(i+1)/fps)
      await tick(ms-elapsed)
      elapsed=ms
      const file='frame-'+String(i).padStart(3,'0')+'.jpg'
      const jpeg=await p.screenshot({path:out+'/'+file,clip,quality:95,
        style:'body *{visibility:hidden!important} #sea{visibility:visible!important}'})
      run.frames.push({file,ms,sha256:hash(jpeg)})
      if((i+1)%fps===0){
        const clock=await p.innerText('#clock')
        console.log(file,clock)
        assert.equal(clock.slice(0,5),'00:0'+(i+1)/fps)
        assert.deepEqual(await orders(),run.start)
      }
    }
    assert.match(await p.innerText('#watch'),new RegExp('Observing AI.*'+name,'i'))
    assert.equal(new Set(run.frames.map(f=>f.sha256)).size,fps*4)
    await key('Space')
  }else{
    await key('Space')
    for(let i=0;i<4;i++)await tick(1000)
    await sample('live',4)
    await key('Space')
    assert.ok(await paused())
    await key('p')
    await p.selectOption('#orbit','quarter')
    await bow('bow4',4)
    assert.notEqual(run.frames.at(-1).sha256,run.frames[2].sha256)
    await click('[data-act=keepPhoto]')
  }
  assert.ok(await paused())
  run.end=await orders()
  assert.deepEqual(run.end,run.start)
  await p.context().close()
}
try{
  for(const [i,name] of ships.entries()){
    if(!process.env.SHIP||process.env.SHIP===name)await check(name,'G'+(i+1))
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
