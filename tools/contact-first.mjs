// #22 #73 #102. Open Weapons from a contact without choosing a round.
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

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||(baseline?'results/contact-first-old':'results/contact-first')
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
  issue('survey','Sonar')
  until(12)
  s.battle.selected='C05'
  record(inputs,s,'select','C05')
  until(36)
  assert.equal(s.depth,14)
  issue('mast',true)
  until(179)
  if(update)issue('updateContact','C05')
  until(188)
  assert.equal(s.battle.reportUntil.C05,192)
  assert.ok(!s.battle.choice)
  const store={getItem(){return this.raw??null},setItem(_,value){this.raw=value}}
  assert.ok(saveWar({version:2,name:'Reid',seed:7},[],s,inputs,null,store).ok)
  return {store,inputs}
}
const report={baseline,sha256:hash(body),runs:[],errors:[],passed:false}
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--mute-audio'],executablePath:process.env.CHROME||'/usr/bin/chromium'})
async function play(width,height,scale,update){
  const {store,inputs}=checkpoint(update)
  const keys=width===1920?{...defaultKeys,scope:'KeyX'}:defaultKeys
  const hasTouch=width===1440
  const row={width,height,scale,update,input:hasTouch?'tap':'keyboard',scope:keyLabels(keys).scope}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,hasTouch,viewport:{width,height},storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[
    {name:'options',value:JSON.stringify({scale,muted:true,keys})},{name:captainKey,value:store.raw}
  ]}]}})
  p.setDefaultTimeout(45000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>hasTouch?p.tap(q+':visible'):p.locator(q+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+(update?'update':'short')+'-'+stage+'.jpg',quality:90})
  const paused='[data-act=pause].active'
  const action=name=>'[data-act='+name+']'
  async function check(stage,lens){
    await p.clock.fastForward(100)
    assert.equal(await p.isVisible('#game.scoping'),lens)
    if(!lens)assert.ok(await p.isVisible('#game:not(.exterior) #map'))
    assert.ok(await p.isVisible(paused))
    assert.equal(await p.innerText('#clock'),'03:08')
    assert.ok(await p.isVisible('#weaponDrawer'))
    assert.ok(!await p.isVisible(action('standDown')))
    assert.ok(!await p.isVisible(action('fire')+':enabled'))
    const view=row[stage]={note:await p.innerText('#tubeNote'),track:await p.isVisible('#orderTrack')?await p.innerText('#orderTrack'):null}
    const visible=['#tubeNote']
    if(view.track!==null)visible.push('#orderTrack')
    for(const kind of ['Single','Heavy','Vls']){
      const selector=action('prepare'+kind)
      visible.push(selector)
      view[kind]={caption:await p.innerText(selector),enabled:await p.isEnabled(selector)}
    }
    await shot(stage)
    for(const selector of visible){
      const el=p.locator(selector)
      assert.ok(await el.isVisible(),selector)
      assert.ok(await el.evaluate(e=>e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1),await el.innerText())
    }
    assert.equal(view.Single.enabled,update)
    assert.equal(view.Heavy.enabled,update)
    assert.equal(view.Vls.enabled,update&&!lens)
    if(update&&lens)assert.equal(view.Vls.caption,'Leave lens for VLS ['+row.scope+']')
    if(!update){
      for(const [kind,seconds] of [['Single',4],['Heavy',24],['Vls',8]]){
        assert.ok(view[kind].caption.replaceAll('\u00a0',' ').endsWith('Need >'+seconds+' s'))
      }
    }
    assert.equal(view.track,update&&!baseline?'Updating Kelda · 3 s':null)
    if(baseline)assert.equal(view.note,'Two hits to sink · Heavy delivers both once per operation')
    else if(!update)assert.equal(view.note,'Track too short · Request a new report after expiry in Contacts')
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    if(hasTouch)await use('#scopeEnter')
    else await p.keyboard.press(keys.scope)
    await p.waitForSelector('#game.scoping')
    await use('#ownWeapons')
    await check('lens',true)
    if(hasTouch)await use('#scopeExit')
    else await p.keyboard.press(keys.scope)
    await check('chart',false)
    await use('#closeWeapons')
    await p.keyboard.press('Escape')
    await use(action('leaveCareer'))
    await use(action('saveCaptainExit'))
    await p.waitForSelector('#continueCareer:visible')
    const raw=await p.evaluate(key=>localStorage.getItem(key),captainKey)
    const {state,inputs:commands}=loadCaptain({getItem:()=>raw}).replay
    assert.deepEqual(commands,inputs)
    assert.equal(state.time,188)
    assert.equal(state.battle.ammo,6)
    assert.ok(!state.battle.vlsSpent)
    assert.ok(!state.battle.prepared)
    assert.ok(!state.battle.choice)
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
