// #397. Same input journal, muted chart and an exterior cut to Tern.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol,startWarPatrol} from '../captain-patrol.js'
import {saveWar,loadCaptain,captainKey} from '../captain-save.js'
import {record} from '../single-check.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {campaignStamp} from '../captain-calendar.js'
import {clock} from '../operations.js'

const legacy=process.argv.includes('--legacy')
const relief=legacy||process.argv.includes('--relief')
const atAnchor=process.argv.includes('--at-anchor')
assert.ok(!atAnchor||!relief)
const film=process.argv.includes('--film')
const out=process.env.OUT||(relief?'results/petrel-clock':'results/escort-clock'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
const report={sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
const portRaw=relief?(await readFile('docs/evidence/faslane-service/1440-sunk-port.json','utf8')).trim():null
const port=relief?loadCaptain({getItem:()=>portRaw}):null
const oldRaw=legacy?(await readFile('docs/evidence/faslane-service/1440-sunk-sailed.json','utf8')).trim():null
const s=legacy?loadCaptain({getItem:()=>oldRaw}).replay.state:relief?startWarPatrol(port,'wolf'):startCareerPatrol('raider')
const career=port?.career??{version:2,name:'Reid',seed:7}
const arrival=relief?120:505
const expectedLine=relief?'Tern at anchor · Petrel continues alone.':'Kelda and Tern · At anchor.'
const inputs=[[0,'ocean207-2',0,'manual']]
function issue(key,value){
  record(inputs,s,key,value)
  if(key==='select')s.battle.selected=value
  else assert.notEqual(order(s,key,value),false)
}
function tick(){step(s);respond(s)}
function save(){
  const storage={raw:portRaw,getItem(){return this.raw},setItem(_,v){this.raw=v}}
  assert.ok(saveWar(career,port?.journal??[],s,inputs,portRaw,storage).ok)
  return storage.raw
}
issue('speed',0)
const reports=relief?[12,24,36]:atAnchor?[408,420,432,444]:[420,432,444,456]
while(s.time<arrival-1){
  if(reports.includes(s.time))issue('survey','Sonar')
  if(atAnchor&&s.time===465){issue('select','C05');issue('prepare','single')}
  if(atAnchor&&s.time===469)issue('fire')
  if(s.time===arrival-25)issue('select','C06')
  tick()
}
const raw=save()
tick()
if(atAnchor){
  assert.equal(s.battle.response,null)
  assert.ok(s.battle.sweep)
  assert.equal(s.battle.career.engagements[0].enemyAt,undefined)
}
const expected=save()
report.date=campaignStamp(s,true)
await writeFile(out+'/before.json',raw+'\n')
await writeFile(out+'/after.json',expected+'\n')
async function play(exterior){
  const name=exterior?'observer':'chart',width=exterior?1440:1920,height=exterior?900:1080
  const recordVideo=film?{dir:out,size:{width,height}}:undefined
  const p=await browser.newPage({recordVideo,viewport:{width,height},offline:true,storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[
    {name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale:exterior?120:100,followHits:!atAnchor})}
  ]}]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.setDefaultTimeout(60000)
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
    assert.equal(await p.innerText('#clock'),clock(arrival-1))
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
    assert.equal(await p.innerText('#clock'),clock(arrival))
    if(exterior){
      run.after=await p.innerText('#watch')
      assert.match(run.after,legacy?/Under way/i:/At anchor/i)
    }
    await shot('after')
    if(exterior){
      await press('Home')
      await p.clock.fastForward(100)
      assert.match(await p.innerText('#watch'),/Your boat · Sable/i)
      assert.equal(await p.innerText('#clock'),clock(arrival))
    }
    await press('k')
    await p.waitForSelector('#allLog:visible')
    run.arrival=await p.locator('#allLog [data-time="'+arrival+'"]').allInnerTexts()
    console.log(name,run.arrival)
    assert.equal(run.arrival.filter(v=>v.includes(expectedLine)).length,legacy?0:1)
    if(atAnchor){
      assert.ok(run.arrival.includes('Tern weighing anchor for West exit.'))
      assert.equal(run.arrival.filter(v=>v.includes('No depth-charge response detected.')).length,1)
      assert.ok(run.arrival.some(v=>v.includes('Kelda · Damaged.')))
      assert.doesNotMatch(await p.innerText('#allLog'),/counterstrike|Escort responding/i)
    }
    await shot('watch')
    if(atAnchor){
      const rows=p.locator('#allLog [data-time="505"]:visible')
      run.sequence=await rows.evaluateAll(list=>list.map(el=>[el.dataset.sequence,el.getAttribute('aria-description'),el.scrollWidth<=el.clientWidth+1]))
      assert.deepEqual(run.sequence,[4,3,2,1].map(i=>[i+'/4','Report '+i+' of 4 at 08:25',true]))
      await p.fill('#reportSearch','Tern')
      assert.deepEqual(await rows.evaluateAll(list=>list.map(el=>el.dataset.sequence)),['4/4','1/4'])
      await press('Escape')
      assert.equal(await rows.count(),4)
    }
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
    assert.equal(await p.innerText('#clock'),clock(arrival))
    run.restored=true
  }catch(e){await shot('failure');throw e}
  finally{
    const video=p.video()
    await p.close()
    if(video){
      await video.saveAs(out+'/'+name+'.webm')
      await video.delete()
    }
  }
}
try{
  await play(true)
  if(!film)await play(false)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
