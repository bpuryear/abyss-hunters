// BUILD=/tmp/q300.html node tools/statement-window.mjs --baseline
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'/tmp/q300-'+(baseline?'before':'after')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const raw=JSON.parse(await readFile('docs/evidence/reid-accord/report.json')).checkpoints.sea
const decode=value=>loadCaptain({getItem:key=>key===captainKey?value:null})
assert.equal(decode(raw).replay.state.time,2699)
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[],passed:false}
async function play(width,height,scale){
  const run={width,height,scale},url='http://localhost/play'
  report.runs.push(run)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01'),press=k=>p.keyboard.press(k)
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:90})
  async function paused(){
    assert.equal(await slot(),raw)
    assert.equal(await p.innerText('#clock'),'44:59')
    assert.ok(await p.isVisible('[data-act=pause].active'))
    return {mode:await p.textContent('#helmMode'),heading:await p.inputValue('#heading'),
      speed:await p.inputValue('#speed'),depth:await p.inputValue('#depth')}
  }
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  await p.locator('#continueCareer:visible').press('Enter')
  await p.waitForSelector('#game.patrolShell #map:visible')
  run.helm=await paused()
  await press('q')
  await p.clock.fastForward(2000)
  assert.equal(await p.innerText('#panelTitle'),'Compare exits')
  run.review=await p.innerText('#panel[open] #passageReview')
  run.hint=await p.innerText('#hintText')
  assert.equal(run.hint,(baseline?'Next 6 min':'Until statement')+' · Course unchanged')
  await shot('compare')
  assert.match(run.review,/06:44:59 UTC/)
  assert.match(run.review,baseline?/Esc keeps paused/:/All choices stay paused · Esc keeps (East|West) exit/)
  if(baseline)assert.match(run.review,/Limit 1440:00/)
  else{
    assert.match(run.review,/Reykjavík statement expected 06:45 UTC · 00:01/)
    assert.match(run.review,/Forecast through 44:59 elapsed/)
    assert.equal(run.review.match(/No entry before the statement on current orders\./g)?.length,2)
    assert.doesNotMatch(run.review,/1440:00|ceasefire/i)
  }
  assert.deepEqual(await paused(),run.helm)
  await press('Escape')
  await p.clock.fastForward(2000)
  assert.ok(!await p.isVisible('#panel[open]'))
  run.afterEscape=await paused()
  assert.deepEqual(run.afterEscape,run.helm)
  await shot('escape')
  await press('Space')
  await p.clock.fastForward(500)
  assert.equal(await p.innerText('#clock'),'44:59')
  assert.equal(await slot(),raw)
  await p.clock.fastForward(500)
  assert.equal(await p.innerText('#panelTitle'),'Ceasefire')
  const settled=await slot(),saved=decode(settled)
  assert.ok(saved.ended)
  run.calendar=saved.career.calendar
  run.ceasefires=saved.career.events.filter(e=>e==='ceasefire').length
  assert.equal(run.calendar,'1984-06-19T06:45:00Z')
  assert.equal(run.ceasefires,1)
  await p.clock.fastForward(2000)
  assert.equal(await slot(),settled)
  await shot('ceasefire')
  await p.close()
}
try{
  await play(1440,900,120)
  await play(1920,1080,100)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
