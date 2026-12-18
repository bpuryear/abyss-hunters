// #397 #22 #60 #6. Compare the retained round during two different warnings.
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain,saveWar} from '../captain-save.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'
import {clock} from '../operations.js'

const priorName=process.argv.includes('--prior-name')
const brief=process.argv.includes('--brief')
const control=process.argv.includes('--control')
const shortRound=control||priorName||process.argv.includes('--short-round')
const out=process.env.OUT||'results/withdraw-order'+(control?'-old':'')
await mkdir(out,{recursive:true})
const hash=x=>createHash('sha256').update(x).digest('hex')
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
const report={shortRound,priorName,brief,control,build:hash(body),runs:[],errors:[],passed:false}

async function play(width,height,scale,hunt){
  const file=hunt?'watch-hunt/before':'escort-choice/early-before'
  const storage={raw:await readFile('docs/evidence/'+file+'.json','utf8'),getItem(){return this.raw},setItem(_,v){this.raw=v}}
  const {career,replay:{state:s,inputs}}=loadCaptain(storage)
  const kind=hunt?'vls':'heavy'
  assert.ok(order(s,'prepare',kind))
  record(inputs,s,'prepare',kind)
  if(hunt)while(s.time<s.battle.prepared.readyAt){step(s);respond(s)}
  s.battle.selected='P8'
  record(inputs,s,'select','P8')
  assert.ok(saveWar(career,[],s,inputs,storage.raw,storage).ok)
  const id=width+'-'+kind,row={id,scale,time:s.time,before:hash(storage.raw)}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:storage.raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:88})
  const receipt='Kelda · '+(hunt?'VLS':shortRound?'Heavy':'Heavy torpedo')+' · Break off cancelled '+(hunt?'loaded order':'preparation')+'. Round retained.'
  try{
    await p.goto(url)
    await use('#continueCareer')
    await use('#ownWeapons')
    assert.match(await p.innerText('#weaponTarget'),/Target · Kelda/)
    const inspected=await p.getAttribute('#contactToggle','aria-label')
    assert.match(inspected,/Royal Viking Star · Observation only/)
    async function checkInspection(){
      assert.equal(await p.getAttribute('#contactToggle','aria-label'),inspected)
      assert.equal(await p.innerText('#weaponTarget'),priorName||control?'Selected · Traffic':'Inspecting · Royal Viking Star')
      if(!priorName&&!control)assert.equal(await p.innerText('#orderTrack'),'Previous target · '+receipt)
      assert.ok(!await p.isVisible('#weaponDrawer [data-act=fire]:enabled'))
      assert.ok(await p.isVisible('#map'))
      assert.ok(await p.isVisible('#helm'))
      assert.ok(await p.locator('#weaponDrawer').evaluate(el=>el.scrollWidth<=el.clientWidth&&el.scrollHeight<=el.clientHeight))
    }
    if(brief){
      await use('#patrolTaskNow')
      await use('#patrolDesk [data-act=brief]')
      row.warning=await p.innerText('#panel')
      assert.match(row.warning,hunt?/Cancels loaded order/:/Cancels preparation/)
      assert.match(row.warning,/Target Kelda/)
      await shot('warning')
      await use('#panel [data-act=breakOffBriefing]')
      row.confirmed=await p.innerText('#panel')
      assert.ok(row.confirmed.includes(receipt))
      assert.equal(await p.isVisible('#panel [data-act=breakOffBriefing]'),false)
      await shot('confirmed')
      await p.keyboard.press('Escape')
      await use('#deskClose')
      if(!await p.isVisible('#weaponDrawer'))await use('#ownWeapons')
    }else await use('[data-act=breakOff]')
    row.drawer=await p.innerText('#weaponDrawer')
    assert.equal(row.drawer.includes(receipt),!control)
    await checkInspection()
    await shot('drawer')
    await use('#closeWeapons')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const raw=await p.evaluate(k=>localStorage.getItem(k),captainKey)
    row.after=hash(raw)
    await writeFile(out+'/'+id+'.json',raw)
    const {state:r}=loadCaptain({getItem:()=>raw}).replay
    assert.equal(r.time,s.time)
    assert.equal(r.battle.selected,'P8')
    assert.equal(r.battle.prepared,undefined)
    assert.equal(r.battle.ammo,s.battle.ammo)
    assert.equal(r.battle.vlsSpent,s.battle.vlsSpent)
    assert.equal(r.battle.career.heavySpent,s.battle.career.heavySpent)
    await p.reload()
    await p.focus('#continueCareer')
    row.hint=await p.innerText('#menuHint')
    assert.equal(row.hint.includes(receipt),!control)
    await shot('hint')
    await use('#continueCareer')
    await use('#ownWeapons')
    await checkInspection()
    await use('#closeWeapons')
    await use('#top [data-act=watchHistory]')
    row.log=await p.innerText('#allLog')
    assert.equal(row.log.split(receipt).length,control?1:2)
    if(!control){
      await p.fill('#reportSearch','Round retained')
      assert.equal(await p.locator('#allLog [data-stamp]:visible').getAttribute('data-stamp'),clock(s.time))
    }
    await shot('watch')
    if(!control){
      await p.fill('#reportSearch',hunt?'VLS':'heavy torpedo')
      row.byWeapon=await p.locator('#allLog [data-stamp]:visible').allInnerTexts()
      assert.equal(row.byWeapon.filter(line=>line.includes(receipt)).length,!hunt&&shortRound?0:1)
      await shot('search')
    }
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  for(const hunt of [false,true]){
    await play(1440,900,120,hunt)
    await play(1920,1080,150,hunt)
    assert.equal(report.runs.at(-1).after,report.runs.at(-2).after)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
