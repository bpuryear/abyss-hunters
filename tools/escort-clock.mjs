// #397. Same input journal, muted chart and an exterior cut to Tern.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {saveWar,loadCaptain,captainKey} from '../captain-save.js'
import {record} from '../single-check.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {campaignStamp} from '../captain-calendar.js'
import {clock} from '../operations.js'

const out=process.env.OUT||'results/escort-clock',url='http://localhost/play'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
const report={sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
const s=startCareerPatrol('raider'),career={version:2,name:'Reid',seed:7}
const inputs=[[0,'ocean207-2',0,'manual']]
function issue(key,value){
  record(inputs,s,key,value)
  if(key==='select')s.battle.selected=value
  else assert.notEqual(order(s,key,value),false)
}
function tick(){step(s);respond(s)}
function save(){
  const storage={raw:null,getItem(){return this.raw},setItem(_,v){this.raw=v}}
  assert.ok(saveWar(career,[],s,inputs,null,storage).ok)
  return storage.raw
}
issue('speed',0)
while(s.time<504){
  if([420,432,444,456].includes(s.time))issue('survey','Sonar')
  if(s.time===480)issue('select','C06')
  tick()
}
const raw=save()
tick()
const expected=save()
report.date=campaignStamp(s,true)
await writeFile(out+'/before.json',raw+'\n')
await writeFile(out+'/after.json',expected+'\n')
async function play(exterior){
  const name=exterior?'observer':'chart',width=exterior?1440:1920,height=exterior?900:1080
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[
    {name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale:exterior?120:100})}
  ]}]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.setDefaultTimeout(15000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>p.locator(q+':visible').press('Enter'),press=k=>p.keyboard.press(k)
  const shot=key=>p.screenshot({path:out+'/'+name+'-'+key+'.jpg',quality:88})
  const run={name,width,height}
  report.runs.push(run)
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    assert.equal(await p.innerText('#clock'),clock(504))
    if(exterior){
      await use(await p.isVisible('#cameraToggle')?'#cameraToggle':'#chartTools')
      await use('[data-act=foeCam]')
      await p.waitForSelector('#game.exterior #sea:visible')
      await p.clock.fastForward(100)
      run.before=await p.innerText('#watch')
      assert.match(run.before,/Tern/i)
      assert.match(run.before,/Under way/i)
    }else await p.waitForSelector('#map:visible')
    await shot('before')
    await use('[data-act=pause]')
    await p.clock.fastForward(1000)
    if(!await p.isVisible('[data-act=pause].active'))await use('[data-act=pause]')
    assert.equal(await p.innerText('#clock'),clock(505))
    if(exterior){
      run.after=await p.innerText('#watch')
      assert.match(run.after,/At anchor/i)
    }
    await shot('after')
    if(exterior)await press('Home')
    await press('k')
    await p.waitForSelector('#allLog:visible')
    run.arrival=await p.locator('#allLog [data-time="505"]').allInnerTexts()
    console.log(name,run.arrival)
    assert.equal(run.arrival.filter(v=>v.includes('Kelda and Tern · At anchor.')).length,1)
    await shot('watch')
    await press('Escape')
    await press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await p.evaluate(key=>localStorage.getItem(key),captainKey)
    assert.equal(saved,expected)
    assert.deepEqual(loadCaptain({getItem:()=>saved}).replay.state,s)
    await p.reload()
    await use('#continueCareer')
    assert.equal(await p.innerText('#clock'),clock(505))
    run.restored=true
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  await play(true)
  await play(false)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
