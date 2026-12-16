import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

// Same recorded orders as flood-replay.test.js. Both builds accept this journal.
const journal='[103,1987,735,[[0,"ocean207-2",0,"manual"],[0,"depth",220],[87,"depth",38],[87,"speed",0],[660,"repair",null],[720,"speed",23]],2791735230]'
const before=process.argv.includes('--baseline')
const out=process.env.OUT||'results/sealed-drain-'+(before?'before':'after')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
try{
  const viewport=process.env.SMALL?{width:1152,height:720}:{width:1440,height:900}
  const report={before,viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),errors:[]}
  const p=await browser.newPage({viewport})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>report.errors.push(e.message))
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),journal)
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+now+60000))
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  async function click(action){
    const box=await p.locator('[data-act='+action+']:visible').boundingBox()
    assert.ok(box&&box.y+box.height<=viewport.height,action)
    await p.mouse.click(box.x+box.width/2,box.y+box.height/2)
    await p.mouse.move(1,1)
    await p.clock.fastForward(300)
  }
  async function capture(name){
    await p.screenshot({path:out+'/'+name+'.jpg',quality:88})
  }
  async function helm(name){
    const state=await p.evaluate(()=>{
      const q=selector=>document.querySelector(selector)
      const pump=q('[data-act=pump]')
      return {clock:q('#clock').innerText,actual:q('#speedVal').innerText,
        order:q('#speed').value,aria:q('#speed').getAttribute('aria-valuetext'),
        water:q('#bilge').innerText,disabled:pump.disabled,pressed:pump.getAttribute('aria-pressed')}
    })
    console.log(name,state)
    report[name]=state
    assert.equal(state.order,'23')
    await capture(name)
    return state
  }
  await click('continueBattle')
  assert.ok(await p.isVisible('[data-act=pause].active'))
  const start=await helm('start')
  assert.match(start.clock,/12:15/)
  assert.equal(start.actual,'6 kn')
  assert.equal(start.aria,'23 knots ordered, Water maximum 6 knots')
  assert.equal(start.pressed,'false')
  assert.equal(start.disabled,before)
  await click('damage')
  await p.waitForSelector('#damageSheet[data-deck=main][data-ready=true]')
  const pump=p.locator('#damageSheet [data-detail=pump]:visible')
  report.damage=await p.innerText('#damageSheet')
  await capture('damage')
  assert.equal(await pump.count(),before?0:1)
  if(!before){
    assert.ok(await pump.isEnabled())
    assert.match(report.damage,/Dry at 12:55 · Travel 203 m/)
    assert.match(report.damage,/5% water · Travel 492 m/)
    const box=await pump.boundingBox()
    assert.ok(box.y+box.height<=viewport.height,'Drain control below viewport')
    await p.mouse.click(box.x+box.width/2,box.y+box.height/2)
    await p.clock.fastForward(300)
    assert.ok(!await p.isVisible('#panel[open]'))
    assert.equal(await p.getAttribute('[data-act=pump]','aria-pressed'),'true')
    await p.keyboard.press('b')
    await p.clock.fastForward(300)
    assert.equal(await p.getAttribute('[data-act=pump]','aria-pressed'),'false')
    await p.keyboard.press('b')
    await p.clock.fastForward(300)
    const returning=process.argv.includes('--return')
    async function adjust(key,count,dir){
      const control=p.locator('#'+key)
      for(let i=0;i<count;i++)await control.press(dir)
    }
    if(returning){
      await adjust('heading',18,'ArrowLeft')
      await adjust('speed',7,'ArrowLeft')
      await p.locator('[data-act=damage]:visible').focus()
    }
    await p.keyboard.press('q')
    await p.clock.fastForward(300)
    const crew=p.locator('#crewOutlook')
    await crew.waitFor()
    report.routes=await crew.innerText()
    assert.match(report.routes,/Stop pumps/)
    if(returning){
      assert.match(report.routes,/Pumping.*26:39/)
      assert.match(report.routes,/Stop pumps.*26:10/)
    }
    await capture('routes')
    await p.keyboard.press('d')
    await p.clock.fastForward(300)
    await p.waitForSelector('#damageSheet[data-deck=main][data-ready=true]')
    await p.keyboard.press('Escape')
    await p.clock.fastForward(300)
    assert.ok(await crew.isVisible())
    await p.keyboard.press('Escape')
    await p.clock.fastForward(300)
    assert.ok(!await p.isVisible('#panel[open]'))
    if(returning){
      assert.equal(await p.inputValue('#heading'),'18')
      assert.equal(await p.inputValue('#speed'),'16')
      await adjust('heading',18,'ArrowRight')
      await adjust('speed',7,'ArrowRight')
      await p.locator('[data-act=damage]:visible').focus()
    }
    const active=await helm('active')
    assert.equal(active.clock,start.clock)
    assert.equal(active.pressed,'true')
    assert.equal(active.aria,'23 knots ordered, Pump maximum 4 knots')
    await p.keyboard.press('Space')
    for(let i=0;i<39;i++)await p.clock.fastForward(1000)
    const wet=await helm('wet')
    assert.match(wet.clock,/12:54/)
    assert.equal(wet.actual,'4 kn')
    assert.equal(wet.aria,active.aria)
    assert.equal(wet.pressed,'true')
    assert.doesNotMatch(wet.water,/Dry/i)
    await p.clock.fastForward(1000)
    const dry=await helm('dry')
    assert.match(dry.clock,/12:55/)
    assert.match(dry.water,/Dry/i)
    assert.equal(dry.pressed,'false')
    assert.ok(dry.disabled)
    assert.equal(dry.aria,'23 knots ordered')
    for(let i=0;i<4;i++)await p.clock.fastForward(1000)
    await p.keyboard.press('Space')
    const after=await helm('accelerating')
    assert.match(after.clock,/12:59/)
    assert.ok(parseFloat(after.actual)>parseFloat(dry.actual))
    assert.equal(after.aria,dry.aria)
    assert.equal(after.pressed,'false')
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}finally{await browser.close()}
