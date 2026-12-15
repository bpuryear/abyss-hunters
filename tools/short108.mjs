// Run from the repo root. BASE=1 uses the previous standalone build.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const [{startEncounter},{step,order},{respond},{encodeBattle}]=await Promise.all(
  ['planner.js','sim.js','combat-watch.js','single-check.js'].map(file=>import(resolve(file))))
const state=startEncounter(1,false,0,true)
const inputs=[[0,'plan',0],[179,'support',0],[183,'support',2]]
while(state.time<199){
  step(state)
  respond(state)
  assert.ok(!state.result)
  const row=inputs.find(r=>r[0]===state.time)
  if(row)assert.ok(order(state,row[1],row[2]))
}
assert.deepEqual(state.battle.support,{active:2,left:41,progress:[3,0,16]})
assert.ok(state.battle.own.rooms[0]>=100)
const raw=encodeBattle(state,inputs)
const baseline=process.env.BASE==='1'
const out=resolve(process.env.OUT||(baseline?'/tmp/shortbefore108':'/tmp/shortafter108'))
const body=await readFile(baseline?'../Abyss-0.107.0.html':'dist/Abyss.html')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const viewport={width:1280,height:720}
const report={baseline,raw,viewport,sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),captures:[],errors:[]}
try{
  const p=await browser.newPage({viewport})
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(value=>localStorage.setItem('abyss.single.1',value),raw)
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.locator('[data-act=continueBattle]:visible').last().click()
  async function capture(name,key,selector){
    await p.keyboard.press(key)
    await p.locator(selector).waitFor()
    await p.mouse.move(1,1)
    const data=await p.evaluate(()=>{
      const panel=document.getElementById('panel')
      const el=panel.querySelector('#crewRecord')||panel.querySelector('#damageSheet')||panel
      return {time:document.getElementById('clock').innerText.slice(0,5),text:el.innerText,
        dialog:panel.innerText,overflow:[panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight]}
    })
    report.captures.push({name,...data})
    await p.screenshot({quality:85,path:resolve(out,name+'.jpg')})
    console.log(name,data.time,data.overflow)
    assert.equal(data.time,'03:19')
  }
  await capture('support','Shift+d','#damageSheet[data-deck=support]')
  await p.locator('#panel [data-act=close]').click()
  await capture('log','k','#watchHistory')
  if(!baseline)for(const capture of report.captures){
    assert.match(capture.text,/Workshop/i)
    assert.match(capture.text,/\b1\s*s short/i)
    assert.match(capture.text,/Closed/i)
  }
  assert.deepEqual(report.errors,[])
  console.log('PASS')
}finally{
  await writeFile(resolve(out,'review.json'),JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
