// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'docs/evidence/core68')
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
  const member=id=>p.locator('#convoySheet [data-inspect='+id+']')
  const pair=p.locator('[data-act=pair]')
  async function shot(name){
    await p.mouse.move(1,1)
    await tick()
    const info=await p.evaluate(()=>{
      const pair=document.querySelector('[data-act=pair]')
      const el=q=>document.querySelector(q)
      return {clock:el('#clock').innerText,helm:['heading','speed','depth'].map(id=>el('#'+id).value),
        paired:pair.getAttribute('aria-pressed'),pair:pair.getClientRects().length?pair.innerText:null,
        selected:el('#panel[open] [data-inspect][aria-pressed=true]')?.dataset.inspect,
        report:el('#panel[open] #convoySheet')?.innerText,exterior:el('#game').classList.contains('exterior'),
        watch:el('#watch').innerText}
    })
    summary.steps.push({name,...info})
    await p.screenshot({path:resolve(out,'frame-'+name+'.png')})
    console.log(name,info.clock,info.selected,info.pair,info.paired)
    assert.match(info.clock,/^00:00/)
    assert.deepEqual(info.helm,summary.steps[0].helm)
    assert.ok(await paused())
    assert.equal(info.exterior,name==='external')
    return info
  }
  async function inspect(id){
    await key('i')
    assert.ok(await p.isVisible('#panel[open] #convoySheet'))
    assert.equal(await member(id).getAttribute('aria-pressed'),'true','Unexpected selection on I')
    assert.match(await p.innerText('#cameraName'),/Sable/i)
    assert.ok(await act('frameCivilian').isVisible())
  }
  async function checkPair(name){
    assert.ok(await p.isHidden('#panel')&&await p.isVisible('#map')&&await pair.isVisible())
    assert.equal(await pair.getAttribute('aria-pressed'),'true')
    assert.ok((await pair.innerText()).toLowerCase().includes(name.toLowerCase()),'Expected frame for '+name)
  }
  await click(act('ocean'))
  await key('Space')
  await p.waitForSelector('#sea:visible')
  await click(act('chart'))
  await shot('start')
  await click(act('convoyReport'))
  assert.equal(await member('G1').getAttribute('aria-pressed'),'true')
  await click(member('G2'))
  assert.equal(await member('G2').getAttribute('aria-pressed'),'true')
  await shot('report-bergen')
  await click(act('frameCivilian'))
  await shot('bergen')
  await checkPair('Bergen')
  await inspect('G2')
  await shot('reopened')
  await click(member('G3'))
  const third=(await member('G3').locator('b').innerText()).trim()
  assert.ok(third&&!/Bergen/i.test(third))
  await click(act('frameCivilian'))
  await shot('third')
  await checkPair(third)
  await key('v')
  await p.waitForSelector('#sea:visible')
  const external=await shot('external')
  assert.match(external.watch,/watching sable/i)
  assert.ok(!await act('frameCivilian').count())
  await key('v')
  await shot('return')
  await checkPair(third)
  await click(act('in'))
  await shot('zoom')
  assert.equal(await pair.getAttribute('aria-pressed'),'false')
  await click(act('local'))
  await shot('patrol')
  assert.ok(await pair.isHidden(),'Patrol retained framed subject')
  await inspect('G1')
  await shot('reset')
  assert.deepEqual(summary.errors,[])
}finally{
  await b.close()
  await writeFile(resolve(out,'frame.json'),JSON.stringify(summary,null,2)+'\n')
}
