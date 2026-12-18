// #22 #73 #102. Compare round availability after Stand down in both views.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {saveWar,captainKey,loadCaptain} from '../captain-save.js'
import {defaultKeys,keyLabels} from '../shortcuts.js'
import {record} from '../single-check.js'

const out=process.env.OUT||'results/choice-play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',hash=x=>createHash('sha256').update(x).digest('hex')
await mkdir(out,{recursive:true})
function checkpoint(update){
  const s=startCareerPatrol('raider'),inputs=[[0,'ocean207-2',0,'manual']]
  function until(t){while(s.time<t){step(s);respond(s)}}
  function issue(key,value){
    assert.ok(order(s,key,value),key)
    record(inputs,s,key,value)
  }
  order(s,'depth',14)
  record(inputs,s,'depth',14)
  issue('chooseRound','vls')
  issue('survey','Sonar')
  until(12)
  s.battle.selected='C05'
  record(inputs,s,'select','C05')
  issue('prepare','vls')
  until(36)
  assert.equal(s.depth,14)
  issue('mast',true)
  until(40)
  issue('prepare','cancel')
  until(179)
  if(update)issue('updateContact','C05')
  until(184)
  assert.equal(s.battle.reportUntil.C05,192)
  assert.equal(s.battle.choice,'vls')
  const store={getItem(){return this.raw??null},setItem(_,value){this.raw=value}}
  assert.ok(saveWar({version:2,name:'Reid',seed:7},[],s,inputs,null,store).ok)
  return {store,inputs}
}
const report={sha256:hash(body),runs:[],errors:[],passed:false}
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--mute-audio'],executablePath:process.env.CHROME||'/usr/bin/chromium'})
async function play(width,height,scale,update){
  const {store,inputs}=checkpoint(update)
  const keys=width===1920?{...defaultKeys,scope:'KeyX'}:defaultKeys
  const hasTouch=width===1440
  const row={width,height,scale,update,input:hasTouch?'tap':'mouse',scope:keyLabels(keys).scope}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,hasTouch,viewport:{width,height},storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[
    {name:'options',value:JSON.stringify({scale,muted:true,keys})},{name:captainKey,value:store.raw}
  ]}]}})
  p.setDefaultTimeout(45000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>p.locator(q+':visible').click()
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+(update?'update':'short')+'-'+stage+'.jpg',quality:90})
  const paused='[data-act=pause].active'
  const action=name=>'[data-act='+name+']'
  async function check(stage,lens){
    await p.clock.fastForward(100)
    assert.equal(await p.isVisible('#game.scoping'),lens)
    if(!lens)assert.ok(await p.isVisible('#game:not(.exterior) #map'))
    assert.ok(await p.isVisible(paused))
    assert.equal(await p.innerText('#clock'),'03:04')
    assert.ok(await p.isVisible('#weaponDrawer'))
    assert.ok(await p.isVisible(action('prepareSingle')+':enabled'))
    assert.ok(!await p.isVisible(action('standDown')))
    assert.ok(!await p.isVisible(action('fire')+':enabled'))
    const vls=p.locator(action('prepareVls'))
    assert.ok(await vls.isVisible())
    row[stage]={vls:await vls.innerText(),single:await p.innerText(action('prepareSingle')),note:await p.innerText('#tubeNote')}
    assert.equal(await p.isVisible('#orderTrack'),update)
    if(update){
      row[stage].track=await p.innerText('#orderTrack')
      assert.equal(row[stage].track,'Updating Kelda · 7 s')
    }
    for(const element of [vls,p.locator('#tubeNote'),...(update?[p.locator('#orderTrack')]:[])]){
      assert.ok(await element.evaluate(e=>e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1),await element.innerText())
    }
    await shot(stage)
    assert.equal(await vls.isEnabled(),update&&!lens)
    const {note,vls:caption}=row[stage]
    if(!update){
      assert.equal(note,'VLS · Track too short')
      assert.equal(caption.replaceAll("\u00a0"," "),'◆ VLS · Need >8 s')
    }else if(lens){
      assert.equal(caption,'◆ Leave lens for VLS ['+row.scope+']')
      assert.match(note,/Leave lens/i)
      assert.ok(note.includes('['+row.scope+']'))
    }else assert.match(note,/^Prepare VLS/i)
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    await use('#scopeEnter')
    await p.waitForSelector('#game.scoping')
    await use('#ownWeapons')
    await check('lens',true)
    await p.keyboard.press(keys.scope)
    await check('chart',false)
    await p.keyboard.press(keys.scope)
    await check('return',true)
    if(hasTouch)await p.tap('#scopeExit')
    else await use('#scopeExit')
    await check('pointer',false)
    await use('#closeWeapons')
    await p.keyboard.press('Escape')
    await use(action('leaveCareer'))
    await use(action('saveCaptainExit'))
    await p.waitForSelector('#continueCareer:visible')
    const raw=await p.evaluate(key=>localStorage.getItem(key),captainKey)
    const {state,inputs:commands}=loadCaptain({getItem:()=>raw}).replay
    assert.deepEqual(commands,inputs)
    assert.equal(state.time,184)
    assert.equal(state.battle.ammo,6)
    assert.ok(!state.battle.vlsSpent)
    assert.ok(!state.battle.prepared)
    assert.equal(state.battle.choice,'vls')
    row.commands=commands.slice(inputs.length)
    console.log(row)
  }catch(e){row.error=e.message;await shot('failure');throw e}
  finally{await p.close()}
}
try{
  for(const update of [false,true]){
    await play(1440,900,120,update)
    await play(1920,1080,100,update)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
