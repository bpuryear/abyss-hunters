import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {saveWar,captainKey,loadCaptain} from '../captain-save.js'
import {record} from '../single-check.js'

const out=process.env.OUT||'results/order-causes',baseline=process.argv.includes('--baseline')
const prior=process.argv.includes('--prior-orders')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',hash=x=>createHash('sha256').update(x).digest('hex')
await mkdir(out,{recursive:true})
const s=startCareerPatrol('raider'),inputs=[[0,'ocean207-2',0,'manual']]
function issue(key,value){
  if(key==='select')s.battle.selected=value
  else assert.ok(order(s,key,value))
  record(inputs,s,key,value)
}
function until(t){while(s.time<t){step(s);respond(s)}}
issue('survey','Sonar')
until(12)
issue('select','C05')
issue('prepare','vls')
until(180)
issue('survey','Sonar')
until(192)
const expired={getItem(){return this.raw??null},setItem(_,value){this.raw=value}}
assert.ok(saveWar({version:2,name:'Reid',seed:7},[],s,inputs,null,expired).ok)
issue('select','C05')
issue('prepare','single')
until(196)
const store={getItem(){return this.raw??null},setItem(_,value){this.raw=value}}
assert.ok(saveWar({version:2,name:'Reid',seed:7},[],s,inputs,null,store).ok)
const report={baseline,sha256:hash(body),runs:[],errors:[],passed:false}
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--mute-audio'],executablePath:process.env.CHROME||'/usr/bin/chromium'})
async function play(width,height,scale){
  const row={width,height,scale,prior}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[
    {name:'options',value:JSON.stringify({scale,muted:true})},{name:captainKey,value:!baseline?expired.raw:store.raw}
  ]}]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:90})
  const check=async()=>{
    assert.equal(await p.innerText('#clock'),'03:16')
    assert.ok(!await p.isVisible('#game.exterior'))
    assert.ok(await p.isEnabled('[data-act=prepareSingle]'))
    if(!baseline){
      assert.equal(await p.innerText('#weaponWindow'),'Track · 176 s left')
      assert.match(await p.innerText('[data-act=prepareSingle]'),/4 s prep/)
      assert.ok(await p.locator('#weaponDrawer').evaluate(el=>el.scrollHeight<=el.clientHeight+1))
    }
    return p.innerText('#weaponDrawer')
  }
  async function brief(stage,raw){
    await use('#patrolTaskNow')
    await use('#patrolDesk [data-act=brief]')
    const text=row[stage]=await p.innerText('#panel')
    await shot(stage)
    await p.keyboard.press('Escape')
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'brief')
    await use('#deskClose')
    assert.equal(await p.innerText('#clock'),stage==='expired'?'03:12':'03:16')
    assert.equal(await p.evaluate(key=>localStorage.getItem(key),captainKey),raw)
    if(prior)assert.match(text,/Request a report in Contacts/)
    else {
      assert.ok(text.includes(stage==='expired'?'Kelda · VLS · Previous track expired · Order cancelled':'Kelda · Single torpedo stood down by captain'))
      assert.match(text,/Round retained/)
      if(stage!=='expired'){
        assert.match(text,/Kelda · Track · 176 s left/)
        assert.doesNotMatch(text,/Request a report|Previous track expired/)
      }
    }
  }
  try{
    await p.goto(url)
    if(!baseline){
      await use('#continueCareer')
      await use('#ownWeapons')
      row.expiredDrawer=await p.innerText('#weaponDrawer')
      assert.match(row.expiredDrawer,/Previous track expired/)
      await use('#ownWeapons')
      await brief('expired',expired.raw)
      await p.evaluate(([key,raw])=>localStorage.setItem(key,raw),[captainKey,store.raw])
      await p.reload()
    }
    await use('#continueCareer')
    await use('#ownWeapons')
    assert.match(await p.innerText('#weaponDrawer'),/Launch · Kelda/i)
    await use('[data-act=standDown]')
    row.live=await check()
    console.log(width,row.live)
    await shot('live')
    await use('#ownWeapons')
    if(!baseline)await brief('released',store.raw)
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const raw=await p.evaluate(key=>localStorage.getItem(key),captainKey)
    const {state,inputs:commands}=loadCaptain({getItem:()=>raw}).replay
    assert.deepEqual(commands,[...inputs,[196,'prepare','cancel']])
    assert.equal(state.battle.reportUntil.C05,372)
    assert.equal(state.battle.ammo,6)
    assert.ok(!state.battle.prepared&&!state.battle.committed)
    row.journal=hash(raw)
    await p.reload()
    await use('#continueCareer')
    await use('#ownWeapons')
    row.restored=await check()
    assert.equal(row.restored,row.live)
    assert.equal(/Track expired/i.test(row.live),baseline)
    await use('#ownWeapons')
    if(!baseline){await brief('continued',raw);assert.equal(row.released,row.continued)}
    await p.keyboard.press('k')
    await p.waitForSelector('#allLog:visible')
    row.watch=await p.locator('#allLog [data-time="196"],#allLog [data-time="192"]').allInnerTexts()
    console.log(width,row.watch)
    if(!baseline){
      assert.equal(row.watch.filter(x=>x.includes('Kelda · VLS cancelled · report expired')).length,1)
      assert.equal(row.watch.filter(x=>x.includes('Kelda · Single torpedo stood down by captain')).length,1)
    }
    await shot('watch')
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  await play(1440,900,120)
  await play(1920,1080,150)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
