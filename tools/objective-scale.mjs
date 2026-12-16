// BEFORE=1 BUILD=../Abyss-Flood-Recovery.html node tools/objective-scale.mjs
// WATCH_BEFORE=1 BUILD=previous.html OUT=/tmp/old-watch node tools/objective-scale.mjs
// node tools/objective-scale.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

// Same paused long patrol as tools/flood-play.mjs. The objective has its own
// deadline, distinct from the patrol clock, and the hull occupies sidebar space.
const journal='[103,1987,735,[[0,"ocean207-2",0,"manual"],[0,"depth",220],[87,"depth",38],[87,"speed",0],[660,"repair",null],[720,"speed",23]],2791735230]'
const before=process.env.BEFORE==='1'
const watchBefore=before||process.env.WATCH_BEFORE==='1'
const out=process.env.OUT||'results/objective-'+(before?'before':'after')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={before,watchBefore,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
async function check(viewport){
  const p=await browser.newPage({viewport})
  p.setDefaultTimeout(8000)
  p.on('pageerror',e=>report.errors.push(e.message))
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),journal)
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+now+60000))
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const tick=()=>p.clock.fastForward(300)
  async function click(selector){
    const el=p.locator(selector+':visible')
    const r=await el.boundingBox()
    assert.ok(r,selector)
    const pt={x:r.x+r.width/2,y:r.y+r.height/2}
    assert.ok(await el.evaluate((e,{x,y})=>e.contains(document.elementFromPoint(x,y)),pt),selector)
    await p.mouse.click(pt.x,pt.y)
    await p.mouse.move(1,1)
    await tick()
  }
  await click('[data-act=continueBattle]')
  for(const percent of [100,120]){
    await click('[data-act=menu]')
    await click('[data-act=settings]')
    if(percent===100)assert.equal(await p.inputValue('#scale'),'100')
    else await p.selectOption('#scale',String(percent))
    await p.keyboard.press('Escape')
    await tick()
    assert.ok(await p.isVisible('[data-act=pause].active'))
    const inspectPanel=()=>p.evaluate(()=>{
      const inspect=el=>{
        const r=el.getBoundingClientRect()
        const visible=r.width>0&&r.height>0&&[r.left+2,r.right-2].every(x=>
          [r.top+2,r.bottom-2].every(y=>el.contains(document.elementFromPoint(x,y))))
        return {text:el.innerText,px:parseFloat(getComputedStyle(el).fontSize),visible,
          fits:el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1,enabled:!el.disabled}
      }
      return {root:parseFloat(getComputedStyle(document.documentElement).fontSize),
        objective:inspect(document.querySelector('#objective')),clock:inspect(document.querySelector('#clock')),
        watch:[...document.querySelectorAll('#surveyStations button')].map(inspect)}
    })
    const state=await inspectPanel()
    const shot=viewport.width+'-'+percent+'.jpg'
    await p.screenshot({path:out+'/'+shot,quality:85})
    report.runs.push({viewport,percent,shot,...state})
    console.log(viewport.width,percent,state)
    assert.equal(state.root,16*percent/100)
    assert.match(state.objective.text,/Hunt Petrel by 22:00/)
    assert.match(state.clock.text,/12:15\s*\/\s*120:00/)
    assert.ok(state.objective.visible&&state.objective.fits)
    assert.ok(state.clock.visible&&state.clock.fits)
    assert.deepEqual(state.watch.map(w=>w.text),['Contact log','Sonar','Periscope','Visual','Radar'])
    function checkWatch(buttons){
      assert.equal(buttons.length,5)
      for(const w of buttons){
        assert.ok(w.visible&&w.fits&&w.enabled,JSON.stringify(w))
        assert.ok(Math.abs(w.px-(watchBefore?13:13*percent/100))<.01,w.text)
      }
    }
    checkWatch(state.watch)
    assert.equal(state.objective.px,before?16:state.root)
    await p.keyboard.press('v')
    await tick()
    if(await p.isVisible('#game.bridge')){
      await p.keyboard.press('Shift+o')
      await tick()
    }
    assert.ok(await p.isVisible('#sea'))
    const exterior=await inspectPanel()
    await p.screenshot({path:out+'/'+viewport.width+'-'+percent+'-exterior.jpg',quality:85})
    report.runs.at(-1).exterior=exterior.watch
    checkWatch(exterior.watch)
    await p.keyboard.press('v')
    await tick()
    assert.ok(await p.isVisible('[data-act=pause].active'))
  }
  await click('#openReports')
  assert.ok(await p.isVisible('#reportDesk'))
  await p.close()
}
try{
  for(const viewport of [{width:1152,height:720},{width:1440,height:900}])await check(viewport)
  assert.deepEqual(report.errors,[])
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}finally{
  await browser.close()
}
