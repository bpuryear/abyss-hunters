// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/sea73')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=1280,height=720
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(30000)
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
  async function shot(name,expected){
    await p.mouse.move(1,1)
    await p.clock.fastForward(1800)
    await tick()
    const state={name,clock:await p.innerText('#clock'),watch:await p.innerText('#watch'),
      selected:await p.locator('[data-member].active').evaluateAll(els=>els.map(e=>e.dataset.member))}
    summary.steps.push(state)
    console.log(name,state.watch)
    const bytes=await p.screenshot({path:resolve(out,name+'.png')})
    state.hash=createHash('sha256').update(bytes).digest('hex')
    assert.ok(await paused()&&await p.isVisible('#sea'))
    assert.match(state.clock,/^00:00/)
    assert.match(state.watch,new RegExp('watching '+expected,'i'))
    return state.hash
  }
  await click(act('ocean'))
  await key('Space')
  await p.waitForSelector('#sea:visible')
  await click(act('convoy'))
  const before=await shot('fjord-default','Fjord')
  const zoom=async()=>{
    await p.evaluate(()=>{window.zoomed=false;document.querySelector('#sea').addEventListener('wheel',()=>window.zoomed=true,{once:true})})
    await p.mouse.move(640,280)
    await p.mouse.wheel(0,2400)
    await tick()
    await p.waitForFunction(()=>window.zoomed,undefined,{polling:100})
  }
  await zoom()
  const wide=await shot('fjord-wide','Fjord')
  assert.notEqual(wide,before)
  await zoom()
  const repeat=await shot('fjord-limit','Fjord')
  summary.sameAtLimit=wide===repeat
  for(const [id,subject] of [['G2','Bergen'],['G3','Puffin'],['G1','Fjord']]){
    await click(p.locator('[data-member='+id+']:visible').last())
    await shot(subject.toLowerCase()+'-switch',subject)
  }
  assert.deepEqual(summary.errors,[])
}finally{
  await b.close()
  await writeFile(resolve(out,'sea.json'),JSON.stringify(summary,null,2)+'\n')
}
