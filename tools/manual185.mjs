// Compare with BUILD=../Abyss-0.183.0.html. Override OUT or CHROME as needed.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||(process.env.BUILD?'docs/evidence/core185/before':'docs/evidence/core185/play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viewport={width:1440,height:900}
const baseline=!!process.env.BUILD
const log={viewport,baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[]}
try{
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
  const shortcuts=['guide','course','foldGuide','waypoint','direct','autoPassage']
  const visibleActions=()=>p.locator(shortcuts.map(id=>'[data-act='+id+']:visible').join(',')).evaluateAll(nodes=>nodes.map(el=>el.dataset.act))
  async function record(name,exterior,bridge){
    await tick(350)
    await tick(350)
    const state=log[name]={
      exterior:await p.isVisible('#game.exterior'),
      bridge:await p.isVisible('#game.bridge'),
      paused:await p.isVisible('[data-act=pause].active'),
      clock:await p.innerText('#clock'),
      visible:await visibleActions(),
      mode:await p.textContent('#helmMode'),
      orders:{heading:await p.inputValue('#heading'),depth:await p.inputValue('#depth'),speed:await p.inputValue('#speed')}
    }
    assert.equal(state.exterior,exterior,name)
    assert.equal(state.bridge,bridge,name)
    assert.ok(state.paused,name)
    assert.equal(state.clock,log.initial.clock,name)
    if(!baseline){
      assert.deepEqual(state.visible,[],name)
      assert.match(state.mode,/manual helm/i,name)
      assert.deepEqual(state.orders,log.initial.orders,name)
    }
  }
  await record('initial',true,true)
  await p.screenshot({path:out+'/initial.jpg',quality:80})
  await p.keyboard.press('Shift+o')
  await record('full',true,false)
  await p.keyboard.press('v')
  await record('chart',false,false)
  await p.keyboard.press('q')
  await tick(350)
  assert.ok(await p.isVisible('#passageReview'))
  log.dialog={text:await p.innerText('#passageReview'),visible:await visibleActions()}
  await p.screenshot({path:out+'/exit.jpg',quality:80})
  if(!baseline){
    assert.deepEqual(log.dialog.visible,[])
    assert.match(log.dialog.text,/Keep East exit/)
    assert.match(await p.textContent('#hintText'),/Course unchanged/)
    assert.equal(await p.isVisible('#hintText'),true)
  }
  await click('[data-act=confirmPassage]')
  assert.ok(await p.isHidden('#passageReview'))
  await record('confirmed',false,false)
  await p.keyboard.press('v')
  await record('returnFull',true,false)
  await p.keyboard.press('Shift+o')
  await record('returned',true,true)
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
