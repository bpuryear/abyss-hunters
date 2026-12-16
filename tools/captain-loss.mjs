// BUILD=dist/Abyss.html OUT=results/captain-loss node tools/captain-loss.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {captainKey,loadCaptain,newCaptain,nextCaptain,saveCaptain} from '../captain-save.js'

const out=process.env.OUT||'results/captain-loss',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',standalone='abyss.single.1'
const bergen='[95,28,532,[[0,"ocean199-2",0,"manual"]],63935589]'
const decode=raw=>loadCaptain({getItem:k=>k===captainKey?raw:null})
const ledger=JSON.parse(await readFile('docs/evidence/service-ledger/report.json','utf8'))
const port=decode(ledger.cases.find(c=>c.id==='A').first).career
const careers=[newCaptain('Sam Reid','free',7),nextCaptain(port,'replacement')]

function checkpoint(c){
  const state=startCareerPatrol(c.mission,c.events.includes('lark-sailing'),c.seed,c.events.includes('morrow-window'))
  const storage=new Map()
  const saved=saveCaptain(c,state,[[0,'ocean207-2',0,'manual']],null,{
    getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)
  })
  assert.ok(saved.ok)
  assert.equal(decode(saved.raw).replay.state.time,0)
  return saved.raw
}

await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[],passed:false}
async function play(c,width,height,scale){
  const id=width+'-'+c.mission,raw=checkpoint(c),run={id,width,height,scale,checkpoint:raw}
  report.runs.push(run)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:standalone,value:bergen},{name:captainKey,value:raw},
      {name:'options',value:JSON.stringify({scale,assist:false})}]}
  ]}})
  p.setDefaultTimeout(5000)
  p.setDefaultNavigationTimeout(30000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01'),press=k=>p.keyboard.press(k),tick=ms=>p.clock.fastForward(ms)
  const enter=s=>p.locator(s+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:90})
  async function slot(){
    const [career,single]=await p.evaluate(keys=>keys.map(k=>localStorage.getItem(k)),[captainKey,standalone])
    assert.equal(single,bergen)
    return career
  }
  async function departure(){
    await p.waitForSelector('#game.patrolShell #map:visible')
    await tick(100)
    assert.equal(await p.innerText('#clock'),'00:00')
    assert.ok(await p.isVisible('[data-act=pause].active'))
    assert.equal(await slot(),raw)
    return p.locator('#heading,#speed,#depth').evaluateAll(inputs=>inputs.map(input=>input.value))
  }
  async function loss(){
    assert.equal(await p.innerText('#panelTitle'),'Command lost')
    assert.match(await p.innerText('#lossReason'),/flood/i)
    for(const action of ['#loadEarlier','#lossNew','[data-act=home]']){
      const button=p.locator('#panel '+action)
      assert.ok(await button.isVisible()&&await button.isEnabled(),action)
    }
    const text=await p.innerText('#panel[open]')
    assert.match(text,/Commander Sam Reid · HMS Sable/)
    assert.match(text,c.mission==='free'?/Patrol 1 · Free patrol/:/Patrol 2 · Pier supplies/)
    assert.match(text,/06:00:00 UTC · At sea/)
    assert.match(text,/06:05:05/)
    assert.match(text,c.mission==='free'?/18 June/:/19 June/)
    return text
  }
  try{
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await enter('#continueCareer')
    run.departure=await departure()
    for(const [control,key,value] of [['speed','Home','0'],['depth','End','220']]){
      await enter('#'+control+'Edit')
      await press(key)
      await press('Escape')
      assert.equal(await p.inputValue('#'+control),value)
    }
    for(let i=0;i<5;i++)await press('t')
    assert.equal(await p.innerText('[data-act=rate]'),'32×')
    await press('Space')
    for(let i=0;i<9;i++)await tick(1000)
    await tick(500)
    assert.equal(await p.innerText('#clock'),'05:04')
    assert.equal(await slot(),raw)
    await tick(32)
    run.loss=await loss()
    await shot('loss')
    run.terminal=await slot()
    const saved=decode(run.terminal)
    assert.deepEqual(saved.loss,{time:305,reason:await p.innerText('#lossReason')})
    assert.deepEqual(saved.career,decode(raw).career)
    assert.ok(!saved.replay)
    await tick(2000)
    await p.reload()
    await tick(100)
    assert.equal(await slot(),run.terminal)
    await enter('#continueCareer')
    run.restored=await loss()
    assert.equal(run.restored,run.loss)
    await enter('#lossNew')
    assert.equal(await p.innerText('#panelTitle'),'New campaign')
    await enter('#panel [data-act=close]')
    assert.equal(await loss(),run.loss)
    assert.equal(await slot(),run.terminal)
    await enter('#lossNew')
    await p.fill('#captainName','Jane Harper')
    await enter('#choosePatrol')
    await enter('#sailPatrol')
    assert.equal(await p.innerText('#panelTitle'),'Replace saved campaign?')
    run.warning=await p.innerText('#panel[open]')
    assert.match(run.warning,/loss report and earlier save for Commander Sam Reid/)
    assert.ok(await p.isVisible('#keepCareer:focus'))
    await shot('warning')
    assert.equal(await slot(),run.terminal)
    await enter('#keepCareer')
    assert.equal(await loss(),run.loss)
    assert.equal(await slot(),run.terminal)
    await enter('#panel [data-act=home]')
    await enter('#continueCareer')
    assert.equal(await loss(),run.loss)
    assert.equal(await slot(),run.terminal)
    await enter('#loadEarlier')
    run.recovered=await departure()
    assert.deepEqual(run.recovered,run.departure)
    await shot('recovered')
    // Reopen the same test fixture for the deliberate replacement branch.
    await p.evaluate(([key,value])=>localStorage.setItem(key,value),[captainKey,run.terminal])
    await p.reload()
    await tick(100)
    await enter('#continueCareer')
    await enter('#lossNew')
    await p.fill('#captainName','Jane Harper')
    await enter('#choosePatrol')
    await enter('#sailPatrol')
    assert.equal(await slot(),run.terminal)
    await enter('#replaceCareer')
    await p.waitForSelector('#game.patrolShell #map:visible')
    const replacement=decode(await slot())
    assert.equal(replacement.career.name,'Jane Harper')
    assert.equal(replacement.replay.state.time,0)
    assert.ok(!replacement.loss&&!replacement.career.portReport)
    run.replaced=true
    console.log(id,run.loss)
  }catch(e){
    console.log(id,await p.innerText('#clock'),await p.locator('#panel').textContent())
    await shot('failure')
    throw e
  }finally{await p.close()}
}
try{
  for(const career of careers){
    await play(career,1440,900,120)
    await play(career,1920,1080,100)
    const [a,b]=report.runs.slice(-2)
    assert.equal(a.terminal,b.terminal)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
