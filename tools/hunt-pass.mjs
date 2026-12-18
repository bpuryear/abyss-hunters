// #397 #22 #60. Fleet dispatch while Sonar owns the response.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey} from '../captain-save.js'
import {wolfHuntJournal} from './wolf-hunt-journal.mjs'
import {clock} from '../operations.js'

const {BUILD='dist/Abyss.html',OUT='results/hunt-pass'}=process.env
const baseline=process.argv.includes('--baseline')
const hash=x=>createHash('sha256').update(x).digest('hex')
const body=await readFile(BUILD),url='http://localhost/play'
const report={baseline,sha256:hash(body),runs:[],errors:[],passed:false}
await mkdir(OUT,{recursive:true})

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--mute-audio']})
async function play(evadeAt,width,height,scale){
  const raw=wolfHuntJournal(143,{evadeAt}),expected=wolfHuntJournal(157,{evadeAt})
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true,reduceMotion:true})}]}
  ]}})
  const run={evadeAt,width,height,scale,start:hash(raw),frames:[]}
  report.runs.push(run)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const pause='#top [data-act=pause]'
  const shot=name=>p.screenshot({path:OUT+'/'+width+'-'+evadeAt+'-'+name+'.jpg',quality:90})
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  await use('#continueCareer')
  const leave='#crewCall [data-act=breakOff]'
  const evade='#crewCall [data-act=evade]'
  const hunt='Fleet · Helicopter hunting submarines'
  async function advance(time){
    while(await p.innerText('#clock')!==clock(time)){
      if(await p.isVisible(pause+'.active'))await use(pause)
      const before=await p.innerText('#clock')
      await p.clock.fastForward(1000)
      const now=await p.innerText('#clock')
      assert.ok(now>before&&now<=clock(time),now)
    }
    if(!await p.isVisible(pause+'.active'))await use(pause)
  }
  for(const time of [143,144,157]){
    await advance(time)
    const crew=await p.innerText('#crewCall')
    assert.equal(await p.isVisible(evade),evadeAt===157)
    assert.ok(!await p.isVisible(leave)&&!await p.isVisible('#crewCall [data-act=viewFlight]'))
    await shot(time)
    if(time===157&&evadeAt===157){
      run.strip=await p.innerText('#hintText')
      run.action=await p.locator(evade).boundingBox()
      run.helm=await p.innerText('#helm')
      await p.keyboard.press('d')
      await p.waitForSelector('#damageSheet:visible')
      run.systems=await p.innerText('#damageSheet')
      assert.match(run.systems,/Drive/)
      await shot('systems')
      await p.keyboard.press('Escape')
      assert.ok(await p.isVisible(evade))
    }
    await use('#patrolTaskNow')
    await use('#patrolDesk [data-act=brief]')
    const brief=await p.innerText('#panel')
    run.frames.push({time,crew,brief})
    assert.equal(await p.isVisible('#panel [data-act=evadeBriefing]'),evadeAt===157)
    for(const text of [crew,brief]){
      if(time===143)assert.match(text,/Helicopter overhead · Intent unknown/)
      else assert.doesNotMatch(text,/Intent unknown/)
      assert.equal(text.split(hunt).length,time===143||baseline?1:2,text)
      assert.doesNotMatch(text,/Break off for port/)
      assert.match(text,evadeAt===157?/Incoming torpedo · Sable/:/Sable evading/)
    }
    if(time===144)await shot('brief')
    await p.keyboard.press('Escape')
    await use('#deskClose')
  }
  await p.keyboard.press('Escape')
  await use('[data-act=leaveCareer]')
  await use('[data-act=saveCaptainExit]')
  await p.waitForSelector('#continueCareer:visible')
  const saved=await p.evaluate(k=>localStorage.getItem(k),captainKey)
  run.saved=hash(saved)
  assert.equal(run.saved,hash(expected))
  await p.reload()
  await p.focus('#continueCareer')
  run.hint=await p.innerText('#menuHint')
  assert.equal(run.hint.split(hunt).length,2)
  assert.equal(run.hint.includes('Break off for port'),baseline)
  await shot('hint')
  await use('#continueCareer')
  assert.equal(await p.innerText('#crewCall'),run.frames.at(-1).crew)
  if(evadeAt===157){
    assert.equal(await p.innerText('#hintText'),run.strip)
    assert.deepEqual(await p.locator(evade).boundingBox(),run.action)
    await use(evade)
  }
  await advance(158)
  run.pass=await p.innerText('#crewCall')
  assert.match(run.pass,/Helicopter hunting.*Torpedo missed Sable/s)
  assert.ok(await p.isVisible(leave)&&await p.isVisible('#crewCall [data-act=viewFlight]'))
  await shot('pass')
  await p.keyboard.press('k')
  run.watch=await p.innerText('#allLog')
  for(const line of [hunt,'Helicopter overhead','Sable evading','Incoming torpedo passed Sable'])
    assert.equal(run.watch.split(line).length,2,line)
  await p.close()
  console.log(width,evadeAt,run.saved)
}
async function water(width,height,scale){
  const raw=await readFile('docs/evidence/withdrawal-credit/raider-ready-end.json','utf8')
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true,reduceMotion:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto(url)
  await p.locator('#continueCareer').press('Enter')
  await p.waitForSelector('#helm:visible')
  const strip=await p.innerText('#hintText'),helm=await p.innerText('#helm')
  await p.screenshot({path:OUT+'/'+width+'-water.jpg',quality:90})
  await p.keyboard.press('d')
  await p.waitForSelector('#damageSheet:visible')
  const systems=await p.innerText('#damageSheet')
  report.water.push({width,height,scale,strip,helm,systems})
  assert.equal(strip,'Water 7% · Draining')
  assert.match(helm,/Water max 25 kn/)
  assert.match(systems,/Water limits speed to 25 kn/)
  await p.close()
}
try{
  report.water=[]
  for(const size of [[1440,900,120],[1920,1080,150]])await water(...size)
  for(const size of [[1440,900,120],[1920,1080,150]])
    for(const evadeAt of [157,134])await play(evadeAt,...size)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(OUT+'/report.json',JSON.stringify(report,null,2)+'\n')
}
