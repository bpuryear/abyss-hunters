// BUILD=../Abyss-0.215.0.html node tools/convoy216.mjs, then node tools/convoy216.mjs
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

const viewport={width:1440,height:900}
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BUILD?.endsWith('Abyss-0.215.0.html')??false
const out=process.env.OUT||'docs/evidence/core216/'+(baseline?'before':'play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const hash=data=>createHash('sha256').update(data).digest('hex')
const log={viewport,baseline,browser:browser.version(),sha256:hash(body),quality:'balanced',runs:[],errors:[],
  method:'Fresh Open ocean through the UI for each ship. Select via Convoy, Follow, then photo mode beam and quarter with toolbar hidden for capture. Keep angle and run four seconds at 1× with a controlled Chromium clock.'}

async function check(name,id){
  const run={name,id,frames:[]}
  log.runs.push(run)
  const p=await browser.newPage({viewport})
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(()=>localStorage.setItem('options',JSON.stringify({quality:'balanced'})))
  const now=new Date('2026-01-01')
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
  async function sample(angle){
    const photo=angle!=='live'
    const clock=await p.innerText('#clock')
    const frame={angle,clock,paused:await paused(),subject:await p.innerText(photo?'#subject':'#watch'),
      buffer:await p.locator('#sea').evaluate(c=>[c.width,c.height]),file:name.toLowerCase()+'-'+angle+'.jpg'}
    const jpeg=await p.screenshot({path:out+'/'+frame.file,quality:79,style:photo?'#photoTools{visibility:hidden!important}':''})
    frame.sha256=hash(jpeg)
    run.frames.push(frame)
    console.log(frame.file,frame.clock,frame.subject)
    assert.equal(frame.paused,photo)
    assert.equal(clock.slice(0,5),photo?'00:00':'00:04')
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
  for(const angle of ['beam','quarter']){
    await p.selectOption('#orbit',angle)
    await tick(1200)
    await sample(angle)
  }
  await click('[data-act=keepPhoto]')
  await tick(1200)
  assert.ok(await paused())
  await key('Space')
  for(let i=0;i<4;i++)await tick(1000)
  await sample('live')
  await key('Space')
  assert.ok(await paused())
  run.end=await orders()
  assert.deepEqual(run.end,run.start)
  await p.context().close()
}
try{
  for(const [i,name] of ['Fjord','Bergen','Puffin'].entries())await check(name,'G'+(i+1))
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
