// BUILD=/tmp/pre-event.html OUT=/tmp/interrupt-before node tools/event-interrupt.mjs --baseline
// OUT=results/event-interrupt node tools/event-interrupt.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'
import {captainKey,saveWar} from '../captain-save.js'
import {anchors} from './event-anchors.mjs'
import {clock} from '../operations.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/event-interrupt',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const drawers=process.argv.includes('--drawers')
const deviceScaleFactor=process.env.ZOOM==='1'?1.25:1
const viewport=deviceScaleFactor>1?{width:1536,height:864}:process.env.LAPTOP==='1'?{width:1280,height:720}:{width:1440,height:900},scale=120
const report={baseline,drawers,deviceScaleFactor,viewport,scale,sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[],passed:false}
await mkdir(out,{recursive:true})

// Keep the first hit, but delay the follow-up until Kelda can strike back
// during flight. Replay only real patrol orders through the captain journal.
function fixture(first,hit){
  const s=startCareerPatrol('raider')
  const inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value=null){
    record(inputs,s,key,value)
    if(key==='select')s.battle.selected=value
    else assert.ok(order(s,key,value),key)
  }
  function until(time){
    while(s.time<time){
      assert.ok(!s.result)
      step(s)
      respond(s)
    }
  }
  issue('survey','Sonar')
  until(12)
  issue('select','C05')
  issue('prepare',first)
  until(first==='vls'?20:16)
  issue('fire')
  until(86)
  if(hit){
    // Same choices and clock without a camera, UI or Watch visit.
    issue('prepare',first==='vls'?'single':'vls')
    until(first==='vls'?90:94)
    issue('fire')
    until(hit)
  }
  const storage={value:null,getItem(){return this.value},setItem(_,v){this.value=v}}
  assert.ok(saveWar({version:2,name:'Lynn',seed:7},[],s,inputs,null,storage).ok)
  return storage.value
}

async function play(browser,kind,hit){
  const vertical=kind==='Vls',weapon=vertical?'VLS':'Torpedo'
  const raw=fixture(vertical?'single':'vls')
  const run={weapon,hit}
  report.runs.push(run)
  const recordVideo=process.env.FILM==='1'&&!vertical?{dir:out,size:viewport}:undefined
  const p=await browser.newPage({offline:true,deviceScaleFactor,viewport,recordVideo,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:raw}]}
  ]}})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=selector=>p.locator(selector+':visible').press('Enter')
  const paused=()=>p.isVisible('[data-act=pause].active')
  const press=k=>p.keyboard.press(k)
  const shot=name=>p.screenshot({path:out+'/'+kind+'-'+name+'.jpg',quality:90})
  const journal=()=>p.evaluate(key=>localStorage.getItem(key),captainKey)
  async function advance(end){
    const [m,s]=(await p.innerText('#clock')).split(':').map(Number)
    for(let t=m*60+s;t<end;t++){
      if(await paused())await use('[data-act=pause]')
      await p.clock.fastForward(1000)
    }
    if(!await paused())await use('[data-act=pause]')
    assert.equal(await p.innerText('#clock'),clock(end))
  }
  async function sample(name,time,chart=false){
    await p.waitForSelector(chart?'#game:not(.exterior) #map:visible':'#game.exterior #sea:visible')
    await p.clock.fastForward(100)
    const view=run[name]=await p.evaluate(()=>{
      const visible=id=>{
        const el=document.getElementById(id)
        return el?.getClientRects().length?el.innerText:null
      }
      return Object.fromEntries(['clock','watch','patrolTaskNow','dispatch','ownSystems','report','hintText','wakeTitle','wakePlan'].map(id=>[id,visible(id)]))
    })
    view.mode=await p.getAttribute('#watch','data-mode')
    console.log(kind,name,view.clock,view.mode,view.hintText)
    await shot(name)
    assert.equal(view.clock,clock(time))
    assert.equal(view.wakeTitle,(baseline?weapon:vertical?'Your VLS':'Your torpedo')+' · Kelda')
    assert.equal(view.wakePlan,clock((vertical?118:126)-time)+' to report')
    const chase=['warning','damage','resumed'].includes(name)
    if(chase){
      if(!baseline)assert.match(view.watch,/Target · Kelda/i)
      assert.match(view.watch,new RegExp(weapon+' camera'))
      assert.equal(view.mode,'event')
    }else if(!chart)assert.equal(view.mode,'own')
    const task=view.patrolTaskNow||view.dispatch
    if(time<hit)assert.match(task,/Counterstrike in 00:01/i)
    else{
      assert.doesNotMatch(task,/Counterstrike/i)
      assert.match(view.dispatch||view.hintText,/Leaking|Water .*rising|Flooding/i)
    }
    if(!chart&&!baseline){
      const {boxes,blocked,same}=await anchors(p)
      view.controls={boxes,blocked,same}
      assert.ok(same)
      assert.deepEqual(blocked,[])
      for(const id of Object.keys(boxes)){
        assert.ok(boxes[id],name+' missing '+id)
        assert.deepEqual(boxes[id],run.warning.controls.boxes[id],name+' moved '+id)
      }
    }
    assert.ok(await paused())
  }
  async function watch(name){
    await press('k')
    await p.waitForSelector('#allLog:visible')
    const rows=run[name]=await p.locator('#allLog [data-time]').evaluateAll(nodes=>nodes.map(r=>[+r.dataset.time,r.innerText]))
    assert.deepEqual(rows.filter(([,text])=>text.includes('Sable hit')),
      [[hit,'Sable hit. Drive damaged · speed limited. Flooding.']])
    await shot(name)
    await press('Escape')
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    assert.equal(await p.innerText('#clock'),'01:26')
    await use('#ownWeapons')
    await use('[data-act=prepare'+kind+']')
    await advance(vertical?94:90)
    await use('#weaponDrawer [data-act=fire]')
    await use('#ownWeapons')
    await advance(hit-1)
    await press('w')
    await sample('warning',hit-1)
    await advance(hit)
    await sample('damage',hit)
    if(drawers){
      run.panels={}
      for(const [name,button] of [['contacts','#contactToggle'],['weapons','#ownWeapons']]){
        await use(button)
        await shot(name)
        const panels=run.panels[name]=await p.evaluate(()=>{
          const boxes={},blocked=[]
          for(const id of ['watch','crewCall','weaponDrawer','patrolDesk','wakeRun','helm','boatBar']){
            const {left,top,right,bottom,width}=document.getElementById(id).getBoundingClientRect()
            if(width)boxes[id]={left,top,right,bottom}
          }
          for(const button of document.querySelectorAll('#crewCall button')){
            const {x,y,width,height}=button.getBoundingClientRect()
            if(!button.contains(document.elementFromPoint(x+width/2,y+height/2)))blocked.push(button.dataset.act)
          }
          return {boxes,blocked}
        })
        const {boxes,blocked}=panels
        assert.ok(boxes.watch&&boxes.crewCall&&boxes.patrolDesk)
        if(name==='weapons'){
          assert.ok(boxes.weaponDrawer)
          assert.equal(await p.isVisible('#weaponDrawer [data-act=fire]'),false)
        }
        assert.deepEqual(blocked,[])
        const c=boxes.crewCall
        for(const [id,b] of Object.entries(boxes)){
          if(id!=='crewCall')assert.ok(b.bottom<=c.top||b.top>=c.bottom||b.right<=c.left||b.left>=c.right,'Repair covers '+id)
        }
      }
      return
    }
    await press('Home')
    await sample('home',hit)
    await watch('history')
    await press('v')
    await sample('chart',hit,true)
    await press('v')
    await sample('exterior',hit)
    await press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await journal()
    assert.notEqual(saved,raw)
    assert.equal(saved,fixture(vertical?'single':'vls',hit))
    run.savedHash=createHash('sha256').update(saved).digest('hex')
    await p.reload()
    await use('#continueCareer')
    assert.equal(await p.innerText('#clock'),clock(hit))
    assert.equal(await journal(),saved)
    await watch('reload')
    assert.deepEqual(run.reload,run.history)
    await press('w')
    await sample('resumed',hit)
  }catch(error){
    await shot('failure')
    console.error(await p.innerText('body'))
    throw error
  }finally{
    await p.close()
    if(recordVideo)await p.video().saveAs(out+'/interruption.webm')
  }
}
const browser=await chromium.launch({args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader'],executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  report.browser=browser.version()
  await play(browser,'Single',110)
  if(!drawers)await play(browser,'Vls',106)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
