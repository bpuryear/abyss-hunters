// Compare with BUILD=../Abyss-0.182.0.html. Override OUT or CHROME as needed.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||(process.env.BUILD?'docs/evidence/core183/before':'docs/evidence/core184/play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const log={sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
async function check(viewport){
  const run={viewport}
  log.runs.push(run)
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector){
    const r=await p.locator(selector+':visible').boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=viewport.width+1&&r.y+r.height<=viewport.height+1,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(1,1)
    await tick(150)
  }
  await click('[data-act=ocean]')
  await p.waitForSelector('#sea:visible')
  if(!await p.isVisible('[data-act=pause].active'))await p.keyboard.press('Space')
  await tick(150)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const graph=p.locator('#aheadGraph')
  async function record(name,open){
    await tick(350)
    await tick(350)
    const state=run[name]={
      sea:await p.locator('#sea').boundingBox(),
      helm:await p.locator('#helm').boundingBox(),
      inset:await p.locator('#map').boundingBox(),
      bridge:await p.isVisible('#game.bridge'),
      profile:await p.isVisible('#depthAhead'),
      graph:await graph.isVisible(),
      paused:await p.isVisible('[data-act=pause].active'),
      clock:await p.innerText('#clock'),
      order:await p.inputValue('#depth')
    }
    assert.ok(state.paused&&state.sea,name)
    assert.equal(state.clock,run.initial.clock,name)
    assert.equal(state.profile,open,name)
    assert.equal(state.graph,open,name)
    if(!open||!process.env.BUILD)assert.ok(state.bridge,name)
    if(!process.env.BUILD){
      for(const id of ['sea','helm','inset'])assert.deepEqual(state[id],run.initial[id],id+' '+name)
    }
  }
  await record('initial',false)
  await p.keyboard.press('y')
  await record('opened',true)
  const jpg=await p.screenshot({path:out+'/opened-'+viewport.width+'.jpg',quality:73})
  run.opened.bytes=jpg.length
  await click('#depthControls button:last-child')
  await record('ordered',true)
  assert.ok(Number(run.ordered.order)>Number(run.opened.order))
  await graph.press('End')
  run.end=await graph.getAttribute('aria-valuenow')
  assert.ok(Number(run.end)>0)
  assert.equal(run.end,await graph.getAttribute('aria-valuemax'))
  await graph.press('Home')
  run.home=await graph.getAttribute('aria-valuenow')
  assert.equal(run.home,'0')
  await p.keyboard.press('y')
  await record('closed',false)
  assert.equal(run.closed.order,run.ordered.order)
  if(!process.env.BUILD){
    assert.equal(await p.evaluate(()=>document.activeElement.id),'toggleAhead')
    await click('#toggleAhead')
    await p.locator('#depth').press('End')
    await record('deep',true)
    run.deep.alert=await p.innerText('#aheadAlert')
    assert.ok(run.deep.alert)
    await p.screenshot({path:out+'/deep-'+viewport.width+'.jpg',quality:73})
    const jump=p.locator('#aheadJump')
    if(await jump.count()){
      await graph.press('Home')
      assert.equal(await graph.getAttribute('aria-valuenow'),'0')
      await click('#aheadJump')
      await record('jump',true)
      run.jump.seconds=await graph.getAttribute('aria-valuenow')
      assert.equal(run.jump.seconds,'73')
      await p.screenshot({path:out+'/jump-'+viewport.width+'.jpg',quality:73})
    }
    await p.locator('#depth').press('Home')
    await record('recovered',true)
    assert.equal(await p.innerText('#aheadAlert'),'')
    if(run.jump)assert.ok(await jump.isHidden())
    await p.keyboard.press('Shift+o')
    await tick(150)
    assert.ok(!await p.isVisible('#game.bridge')&&await graph.isVisible())
    await p.keyboard.press('Shift+o')
    await record('back',true)
    assert.equal(await p.evaluate(()=>document.activeElement.id),'toggleAhead')
    await click('#closeAhead')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'toggleAhead')
    await record('dismissed',false)
  }
  await p.close()
}
try{
  await check({width:1152,height:720})
  await check({width:1920,height:1080})
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
