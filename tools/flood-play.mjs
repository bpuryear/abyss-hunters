// BEFORE=1 BUILD=../Abyss-Continue.html node tools/flood-play.mjs
// node tools/flood-play.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

// Same recorded orders as flood-replay.test.js. Both builds accept this journal.
const journal='[103,1987,735,[[0,"ocean207-2",0,"manual"],[0,"depth",220],[87,"depth",38],[87,"speed",0],[660,"repair",null],[720,"speed",23]],2791735230]'
const before=process.env.BEFORE==='1'
const out=process.env.OUT||'results/flood-'+(before?'before':'after')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
try{
  const viewport={width:1440,height:900}
  const report={before,viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),errors:[]}
  const p=await browser.newPage({viewport})
  p.setDefaultTimeout(5000)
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
  async function helm(){
    const state=await p.evaluate(()=>{
      const speed=document.querySelector('#speed')
      // Count current warnings only. The time-stamped seal report stays in history.
      const drainingCount=[...document.querySelectorAll('#hullDock,#helm')]
        .filter(el=>el.getClientRects().length)
        .reduce((n,el)=>n+(el.innerText.match(/\bdraining\b/gi)?.length??0),0)
      return {clock:document.querySelector('#clock').innerText,actual:document.querySelector('#speedVal').innerText,
        order:speed.value,aria:speed.getAttribute('aria-valuetext'),label:speed.closest('section').querySelector('.ordered').innerText,
        water:document.querySelector('#bilge').innerText,drainingCount}
    })
    console.log(state)
    assert.equal(state.order,'23')
    assert.match(state.label,/Set 23 kn/i)
    return state
  }
  await click('continueBattle')
  assert.ok(await p.isVisible('[data-act=pause].active'))
  report.start=await helm()
  await capture('helm')
  assert.match(report.start.clock,/12:15/)
  assert.equal(report.start.actual,before?'7.5 kn':'6 kn')
  assert.equal(report.start.aria,'23 knots ordered'+(before?'':', Water maximum 6 knots'))
  assert.equal(/Water Max 6/i.test(report.start.label),!before)
  await click('damage')
  const note=p.locator('#damageSheet .strainStrip small')
  await note.waitFor({state:'visible'})
  report.note=await note.innerText()
  await capture('damage')
  assert.equal(report.note.includes('Water limits speed to 6 kn.'),!before)
  await p.keyboard.press('Escape')
  await p.clock.fastForward(300)
  assert.ok(!await p.isVisible('#panel[open]'))
  await p.keyboard.press('Space')
  for(let i=1;i<=69;i++){
    await p.clock.fastForward(1000)
    if(i===30){
      report.draining=await helm()
      assert.match(report.draining.clock,/12:45/)
      assert.equal(report.draining.actual,before?'22.5 kn':'15 kn')
      assert.equal(report.draining.aria,'23 knots ordered'+(before?'':', Water maximum 16 knots'))
      await capture('draining')
      if(!before)assert.equal(report.draining.drainingCount,1,'Show one live Draining warning')
    }
    if(await p.isVisible('[data-act=pause].active')){
      // The old build overheats and pauses before the compartments drain.
      assert.ok(before&&!report.cooling)
      report.cooling=await helm()
      assert.match(report.cooling.aria,/Cooling maximum 8 knots/)
      await capture('cooling')
      await p.keyboard.press('Space')
    }
  }
  await p.keyboard.press('Space')
  report.end=await helm()
  await capture('dry')
  assert.match(report.end.clock,/13:24/)
  assert.equal(report.end.aria,'23 knots ordered'+(before?', Cooling maximum 8 knots':''))
  assert.equal(report.end.actual,before?'8 kn':'23 kn')
  assert.match(report.end.water,/Dry/i)
  assert.equal(report.end.drainingCount,0)
  await click('inspectHullDamage')
  await p.waitForSelector('#damageSheet[data-deck=main][data-ready=true]')
  assert.equal(await p.innerText('#clock'),report.end.clock)
  assert.equal(await p.inputValue('#speed'),report.end.order)
  assert.deepEqual(report.errors,[])
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}finally{await browser.close()}
