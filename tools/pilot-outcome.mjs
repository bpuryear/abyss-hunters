// BEFORE=1 BUILD=path/to/previous.html OUT=/tmp/pilot-before node tools/pilot-outcome.mjs
// OUT=/tmp/pilot-after node tools/pilot-outcome.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {encodeBattle,record} from '../single-check.js'

const before=process.env.BEFORE==='1'
const out=process.env.OUT||'results/pilot-'+(before?'before':'after')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const mode='ocean207-2',s=startEncounter(1,false,0,true,mode,'manual')
s.battle.wake.automatic=true
const inputs=[[0,mode,0,'manual']]
order(s,'speed',0)
record(inputs,s,'speed',0)
while(s.time<668&&!s.result){step(s);respond(s)}
assert.equal(s.battle.convoy.arrivedAt,668)
assert.deepEqual([s.battle.traffic.main.hold,s.battle.traffic.alternate.hold],[210,12])
const fixture=encodeBattle(s,inputs)
const outcome='11:08 · Fjord arrived alone. Exit waits swapped.'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={before,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),fixture,runs:[],errors:[]}
async function check(viewport){
  const p=await browser.newPage({viewport})
  const run={viewport}
  report.runs.push(run)
  p.on('pageerror',e=>report.errors.push(e.message))
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),fixture)
  await p.goto(url)
  await p.click('[data-act=continueBattle]')
  await p.waitForSelector('#map:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const readings=()=>p.evaluate(()=>({
    orders:['heading','speed','depth'].map(k=>document.getElementById(k).value),
    clock:document.querySelector('#clock').innerText,
    helm:document.querySelector('#helmMode').innerText,
    paused:!!document.querySelector('[data-act=pause].active')
  }))
  run.start=await readings()
  assert.equal(run.start.clock,'11:08 / 120:00')
  assert.equal(run.start.orders[1],'0')
  assert.ok(run.start.paused)
  assert.match(run.start.helm,/Manual/)
  async function inspect(selector,name){
    await p.waitForSelector(selector+':visible')
    const buttons=await p.locator(selector+' button:visible').evaluateAll(els=>els.map(el=>{
      const r=el.getBoundingClientRect()
      const reachable=!el.disabled&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&
        el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
      return {label:el.innerText,reachable}
    }))
    const text=await p.innerText(selector)
    run[name]={buttons,text}
    console.log(viewport.width,name,text)
    await p.screenshot({path:out+'/'+viewport.width+'-'+name+'.jpg',quality:80})
    assert.ok(buttons.length>=2)
    for(const b of buttons)assert.ok(b.reachable,b.label)
    if(!before)assert.ok(text.includes(outcome),text)
    assert.deepEqual(await readings(),run.start)
  }
  await p.keyboard.press('i')
  await p.click('#convoySheet [data-inspect=G1]')
  await inspect('#convoySheet','convoy')
  if(!before)assert.match(await p.innerText('#memberReport'),/Pilot · 11:00 \(no cutoff\)/)
  assert.match(await p.innerText('#memberReport'),/East 210 s · West 12 s/)
  await p.click('#convoySheet [data-act=close]')
  assert.deepEqual(await readings(),run.start)
  await p.keyboard.press('q')
  await inspect('#passageReview','compare')
  const rows=await p.locator('#passageReview .routeReadings > section').allInnerTexts()
  assert.match(rows[0],/Hold 210 s\s+East exit/i)
  assert.match(rows[1],/Hold 12 s\s+West exit/i)
  await p.click('#passageReview [data-act=close]')
  assert.deepEqual(await readings(),run.start)
  await p.context().close()
}
try{
  for(const viewport of [{width:1152,height:720},{width:1440,height:900}])await check(viewport)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
