// Compare with BUILD=../Abyss-0.194.0.html. Override OUT or CHROME as needed.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
const {chromium}=createRequire(process.cwd()+'/package.json')('playwright-core')

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||(process.env.BUILD?'docs/evidence/core195/exit/before':'docs/evidence/core195/exit/play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const baseline=process.env.BUILD?.endsWith('Abyss-0.194.0.html')??false
const log={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
async function check(viewport,scale){
  const run={viewport,scale}
  log.runs.push(run)
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.addInitScript(scale=>localStorage.setItem('options',JSON.stringify({scale})),scale)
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
  assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
  const key=async k=>{await p.keyboard.press(k);await tick(150)}
  const shot=name=>p.screenshot({path:out+'/'+name+'-'+viewport.width+'-'+scale+'.jpg',quality:70})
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
    {
      const lines=state.objective.split('\n')
      const lane=selected===west?'West':'East'
      assert.match(lines[0],/^Now · Hunt Petrel/,name)
      if(!baseline){
        assert.equal(lines.length,1,name)
        assert.ok(await p.isVisible('#watchLine'),name)
        assert.equal(lanes.find(l=>l.id===selected).heading,'◆ Return · '+lane+(chart?' · 12 s':' · Hold 12 s'),name)
        assert.ok(await p.locator('.selectedExit small').evaluate(el=>el.scrollWidth<=el.clientWidth+1),name)
      }else{
        assert.equal(lines.length,2,name)
        assert.ok(lines[1].startsWith('Return · '+lane+' exit'),name)
      }
    }
    assert.ok(await p.isVisible('[data-act=pause].active')&&!await p.isVisible('#panel[open]'),name)
    assert.equal(await p.isVisible('#game.bridge'),!chart,name)
    assert.equal(await p.isVisible('#sea'),!chart,name)
    assert.equal(state.clock,run.initial.clock,name)
    assert.deepEqual(state.orders,expected,name)
    assert.deepEqual(lanes.filter(l=>l.heading.includes('◆')).map(l=>l.id),[selected],name)
    if(selected===west){
      const report=p.locator('#report')
      state.reportVisible=await report.isVisible()
      state.report=state.reportVisible?await report.innerText():await p.innerText('#history')
      if(!chart)assert.ok(state.reportVisible,name)
      assert.match(state.report,baseline?/orders unchanged/i:/West exit selected\./i,name)
      if(!baseline)assert.doesNotMatch(state.report,/unchanged/i,name)
    }
    assert.deepEqual(visible,chart?[east,west]:[selected],name)
  }
  async function compare(other){
    await key('q')
    assert.ok(await p.isVisible('#passageReview')&&await p.isVisible('#sea'))
    assert.match(await p.textContent('[data-act=confirmPassage]'),new RegExp(other+' exit','i'))
    assert.deepEqual(await orders(),expected)
  }
  await record('initial',east)
  for(const control of ['heading','speed','depth']){
    await compare('West')
    await click('[data-act=confirmPassage]')
    await record(control+'Selected',west)
    await click('#'+control+'Controls button:last-child')
    expected[control]=String(Number(expected[control])+1)
    await record(control,west)
    if(control==='heading')await shot('adjusted')
    await key('v')
    await record(control+'Chart',west,true)
    await key('v')
    await record(control+'Returned',west)
    await click('#'+control+'Controls button:first-child')
    expected[control]=String(Number(expected[control])-1)
    await compare('East')
    await click('[data-act=confirmPassage]')
    await record(control+'Reset',east)
  }
  await p.close()
}
try{
  for(const scale of [100,120]){
    await check({width:1152,height:720},scale)
    await check({width:1440,height:900},scale)
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
