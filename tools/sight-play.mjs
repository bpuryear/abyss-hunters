// #73 #397. Intercept Fjord and write a private note from a paused patrol.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {saveWar,captainKey,loadCaptain} from '../captain-save.js'
import {record} from '../single-check.js'

const out=process.env.OUT||'results/sight-play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',hash=x=>createHash('sha256').update(x).digest('hex')
await mkdir(out,{recursive:true})
const s=startCareerPatrol('raider'),inputs=[[0,'ocean207-2',0,'manual']]
function until(t){while(s.time<t){step(s);respond(s)}}
function issue(key,value){
  assert.notEqual(order(s,key,value),false,key)
  record(inputs,s,key,value)
}
issue('heading',350)
issue('speed',20)
issue('depth',10)
until(1310)
issue('survey','Sonar')
until(1325)
assert.ok(s.battle.seen164.C05)
s.battle.selected='C05'
record(inputs,s,'select','C05')
issue('prepare','heavy')
until(1346)
issue('mast',true)
until(1350)
const store={getItem(){return this.raw??null},setItem(_,value){this.raw=value}}
assert.ok(saveWar({version:2,name:'Reid',seed:7},[],s,inputs,null,store).ok)
const report={sha256:hash(body),runs:[],errors:[],passed:false}
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--mute-audio'],executablePath:process.env.CHROME||'/usr/bin/chromium'})
async function play(width,height,scale){
  const row={width,height,scale}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[
    {name:'options',value:JSON.stringify({scale,muted:true})},{name:captainKey,value:store.raw}
  ]}]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>p.locator(q+':visible').click()
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:90})
  const paused='[data-act=pause].active'
  p.setDefaultTimeout(60000)
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    await p.clock.fastForward(100)
    assert.ok(await p.isVisible(paused))
    await use('#scopeEnter')
    await p.clock.fastForward(200)
    for(let n=0;n<7;n++)await use('#scopeLeft')
    await p.clock.fastForward(200)
    row.lens=await p.innerText('#scopeReading')
    row.box=await p.locator('#lens').boundingBox()
    await shot('ship')
    const lens=p.locator('#lens')
    await lens.click({position:{x:row.box.width/2,y:row.box.height*.8}})
    row.miss=await p.innerText('#sightHint')
    assert.match(row.miss,/No ship/)
    assert.ok(await p.isDisabled('#markSight'))
    await lens.click()
    row.hit=await p.innerText('#sightHint')
    assert.ok(await p.isEnabled('#markSight'),row.hit)
    await use('#markSight')
    row.note=await p.innerText('#sightEntry')
    assert.match(row.note,/Unidentified/)
    row.origin=await p.innerText('#sightOrigin')
    await use('#identifySight')
    await shot('cards')
    await use('[data-label=Escort]')
    row.label=await p.innerText('#sightEntry')
    assert.match(row.label,/Escort.*tentative/)
    await shot('labeled')
    await use('#scopeExit')
    assert.ok(await p.isVisible(paused))
    assert.match(await p.innerText('#ownWeapons'),/Kelda/i)
    await use('#openSights')
    await use('#identifySight')
    await use('[data-label=Merchant]')
    row.revised=await p.innerText('#sightEntry')
    assert.match(row.revised,/Merchant.*tentative/)
    assert.equal(await p.inputValue('#sightLink'),'')
    await p.selectOption('#sightLink','G1')
    row.link=await p.innerText('#sightLink option:checked')
    assert.match(row.link,/Fjord/)
    await shot('linked')
    await use('#closeSights')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const raw=await p.evaluate(key=>localStorage.getItem(key),captainKey)
    const {state,inputs:commands}=loadCaptain({getItem:()=>raw}).replay
    row.saved=hash(raw)
    row.orders=commands.slice(inputs.length)
    assert.deepEqual(state,{...s,battle:{...s.battle,sights:[{time:1350,bearing:315,label:'Merchant',link:'G1'}]}})
    assert.deepEqual(commands,[...inputs,[1350,'markSight',315],[1350,'labelSight',[0,'Escort']],
      [1350,'labelSight',[0,'Merchant']],[1350,'linkSight',[0,'G1']]])
    await p.reload()
    await use('#continueCareer')
    await p.clock.fastForward(100)
    await use('#openSights')
    row.restored=await p.innerText('#sightEntry')
    assert.equal(row.restored,row.revised)
    assert.equal(await p.inputValue('#sightLink'),'G1')
    assert.equal(await p.innerText('#sightOrigin'),row.origin)
    await shot('restored')
    console.log(row)
  }catch(e){row.error=e.message;await shot('failure');throw e}
  finally{await p.close()}
}
try{
  await play(1440,900,120)
  await play(1920,1080,100)
  assert.equal(report.runs[0].saved,report.runs[1].saved)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
