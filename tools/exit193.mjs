// Compare with BUILD=../Abyss-0.192.0.html. Override OUT or CHROME as needed.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
const {chromium}=createRequire(process.cwd()+'/package.json')('playwright-core')

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||(process.env.BUILD?'docs/evidence/core193/before':'docs/evidence/core193/play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const baseline=process.env.BUILD?.endsWith('Abyss-0.192.0.html')??false
const log={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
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
  if(await p.isVisible('#newPatrol'))await click('#newPatrol')
  await click('[data-act=ocean]')
  await p.waitForSelector('#sea:visible')
  if(!await p.isVisible('[data-act=pause].active'))await p.keyboard.press('Space')
  await tick(150)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const key=async k=>{await p.keyboard.press(k);await tick(150)}
  const shot=name=>p.screenshot({path:out+'/'+name+'-'+viewport.width+'.jpg',quality:80})
  const east='mainLane',west='alternateLane'
  const orders=async()=>({heading:await p.inputValue('#heading'),speed:await p.inputValue('#speed'),depth:await p.inputValue('#depth')})
  const expected=await orders()
  async function record(name,selected,chart=false){
    const lanes=await p.locator('#mainLane,#alternateLane').evaluateAll(els=>els.map(el=>({
      id:el.id,heading:el.firstElementChild.textContent,status:el.lastElementChild.textContent
    })))
    const visible=await p.locator('#mainLane:visible,#alternateLane:visible').evaluateAll(els=>els.map(el=>el.id))
    const state=run[name]={lanes,visible,orders:await orders(),clock:await p.innerText('#clock')}
    const objective=p.locator(chart?'#objective':'#liveLeg p')
    assert.ok(await objective.isVisible(),name)
    state.objective=await objective.innerText()
    if(!baseline){
      const lines=state.objective.split('\n')
      const lane=selected===west?'West':'East'
      assert.match(lines[0],/^Now · Hunt Petrel/,name)
      assert.equal(lines.length,1,name)
      assert.ok(await p.isVisible('#watchLine'),name)
      assert.equal(lanes.find(l=>l.id===selected).heading,'◆ Return · '+lane+(chart?' · 12 s':' · Hold 12 s'),name)
      assert.ok(await p.locator('.selectedExit small').evaluate(el=>el.scrollWidth<=el.clientWidth+1),name)
    }
    assert.ok(await p.isVisible('[data-act=pause].active')&&!await p.isVisible('#panel[open]'),name)
    assert.equal(await p.isVisible('#game.bridge'),!chart,name)
    assert.equal(await p.isVisible('#sea'),!chart,name)
    assert.equal(state.clock,run.initial.clock,name)
    assert.deepEqual(state.orders,expected,name)
    assert.deepEqual(lanes.filter(l=>l.heading.includes('◆')).map(l=>l.id),[selected],name)
    assert.deepEqual(visible,chart?[east,west]:[baseline?east:selected],name)
  }
  async function compare(other){
    await key('q')
    assert.ok(await p.isVisible('#passageReview')&&await p.isVisible('#sea'))
    assert.match(await p.textContent('[data-act=confirmPassage]'),new RegExp(other+' exit','i'))
    assert.deepEqual(await orders(),expected)
  }
  await record('initial',east)
  await shot('initial')
  await compare('West')
  await click('#passageReview [data-act=close]')
  await record('kept',east)
  await compare('West')
  await click('[data-act=confirmPassage]')
  await record('west',west)
  await shot('west')
  await compare('East')
  await key('Escape')
  await record('cancelled',west)
  await key('v')
  await record('chart',west,true)
  await shot('chart')
  await key('v')
  await record('returned',west)
  await click('#headingControls button:last-child')
  expected.heading=String((Number(expected.heading)+1)%360)
  await record('adjusted',west)
  await shot('adjusted')
  await compare('East')
  await click('[data-act=confirmPassage]')
  await record('east',east)
  await shot('east')
  await p.close()
}
try{
  await check({width:1152,height:720})
  await check({width:1440,height:900})
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
