// BUILD=previous.html OUT=results/workboat/before node tools/workboat-play.mjs
// OUT=results/workboat/after node tools/workboat-play.mjs
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(process.cwd()+'/package.json')('playwright-core')

const out=process.env.OUT||'results/workboat/play',viewport={width:1440,height:900}
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=b=>createHash('sha256').update(b).digest('hex')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const log={viewport,quality:'balanced',browser:browser.version(),sha256:hash(body),frames:[],errors:[],passed:false}
try{
  const p=await browser.newPage({viewport})
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(()=>localStorage.setItem('options',JSON.stringify({quality:'balanced'})))
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=(ms=1200)=>p.clock.fastForward(ms)
  const key=k=>p.keyboard.press(k)
  const orders=()=>p.evaluate(()=>['heading','speed','depth'].map(k=>document.getElementById(k).value))
  const matched=async()=>await p.getAttribute('[data-act=common]','aria-pressed')==='true'
  async function click(selector){
    const point=await p.locator(selector+':visible').evaluate(el=>{
      const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
      return el.contains(document.elementFromPoint(x,y))?{x,y}:null
    })
    assert.ok(point,selector)
    await p.mouse.click(point.x,point.y)
    await p.mouse.move(2,2)
  }
  async function follow(id){
    await key('i')
    await click('[data-inspect='+id+']')
    assert.equal(await p.getAttribute('[data-inspect='+id+']','aria-pressed'),'true')
    await click('[data-act=followCivilian]')
    await tick()
    await key('p')
  }
  async function sample(name,pose,common=false){
    if(pose==='closest'){
      await p.mouse.move(720,450)
      const wheel=p.evaluate(()=>new Promise(resolve=>document.querySelector('#sea')
        .addEventListener('wheel',()=>resolve(true),{once:true})))
      await p.mouse.wheel(0,-1600)
      await wheel
      assert.equal(await p.inputValue('#orbit'),'free')
      await p.mouse.move(2,2)
    }else await p.selectOption('#orbit',pose)
    await tick()
    const subject=await p.innerText('#subject'),clock=await p.innerText('#clock')
    const buffer=await p.locator('#sea').evaluate(c=>[c.width,c.height])
    const file=name+'-'+(common?'matched-':'')+pose+'.jpg'
    assert.equal(subject.toLowerCase(),name)
    assert.ok(await p.locator('[data-act=pause].active').count())
    assert.equal(await matched(),common)
    assert.deepEqual(await orders(),log.start)
    assert.match(clock,/^00:00/)
    assert.deepEqual(buffer,[1440,900])
    const jpeg=await p.screenshot({path:out+'/'+file,quality:92,style:'#photoTools{visibility:hidden!important}'})
    log.frames.push({file,subject,pose,common,clock,buffer,sha256:hash(jpeg)})
    console.log(file,clock)
  }
  await click('[data-act=ocean]')
  await tick(150)
  await p.waitForSelector('#sea:visible')
  await key('Space')
  log.start=await orders()
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await follow('G3')
  for(const pose of ['beam','quarter','closest'])await sample('puffin',pose)
  await click('[data-act=leavePhoto]')
  await tick()
  await click('[data-act=common]')
  await key('p')
  await sample('puffin','beam',true)
  await click('[data-act=leavePhoto]')
  await follow('G1')
  await sample('fjord','beam',true)
  await click('[data-act=leavePhoto]')
  await click('[data-act=common]')
  await key('p')
  await sample('fjord','beam')
  await click('[data-act=leavePhoto]')
  await tick()
  assert.match(await p.innerText('#watch'),/Fjord/i)
  log.end=await orders()
  assert.deepEqual(log.start,log.end)
  assert.equal(new Set(log.frames.map(f=>f.sha256)).size,log.frames.length)
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
