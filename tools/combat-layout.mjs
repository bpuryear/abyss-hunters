// #385. OUT=results/combat-layout node tools/combat-layout.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {decodeBattle,encodeBattle} from '../single-check.js'
import {chromium} from 'playwright-core'
const out=process.env.OUT||'results/combat-layout'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const report={sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
async function play(width,height,scale,journal){
  const recordVideo=process.env.FILM==='1'&&width===1440?{dir:out,size:{width,height}}:undefined
  const reduceMotion=width===1280
  const p=await browser.newPage({offline:true,viewport:{width,height},recordVideo,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale,reduceMotion})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  const run={width,height,scale,reduceMotion}
  report.runs.push(run)
  const use=s=>p.locator(s+':visible').press('Enter'),press=k=>p.keyboard.press(k)
  const tick=ms=>p.clock.fastForward(ms)
  for(const s of ['#newPatrol','[data-act=planner]','[data-mission=drill]','#advancedPlan'])await use(s)
  assert.equal(await p.inputValue('#transitHull'),'')
  await p.fill('#encounterNumber','4')
  await use('#advancedPlan')
  await use('[data-act=launchPlan]')
  await p.waitForSelector('#game.patrolShell')
  await tick(100)
  await press('Space')
  await p.waitForSelector('[data-act=pause].active')
  if(!await p.isVisible('#game.exterior #sea'))await press('v')
  if(journal){
    run.journal=journal
    await p.locator('#stationsToggle').focus()
    await press('Space')
    if(journal==='combat')await press('c')
    await tick(1200)
    if(journal==='combat'){
      assert.ok(await p.isVisible('#combatDesk'))
      await press('Escape')
    }
    await press('Space')
    await p.waitForSelector('[data-act=pause].active')
    const read=()=>p.evaluate(()=>({
      clock:document.querySelector('#clock').innerText,
      watch:document.querySelector('#watch span').textContent,
      orders:['heading','speed','depth'].map(k=>document.getElementById(k).value)
    }))
    run.live=await read()
    assert.equal(run.live.clock,'00:01')
    await press('Escape')
    await use('[data-act=quit]')
    await use('[data-act=leaveBattle]')
    await p.waitForSelector('[data-act=continueBattle]:visible')
    const saved=()=>p.evaluate(()=>localStorage.getItem('abyss.single.1'))
    const raw=await saved()
    run.packet=JSON.parse(raw)
    const {state,inputs}=decodeBattle(raw)
    assert.equal(encodeBattle(state,inputs),raw)
    assert.deepEqual(inputs,[[0,'offshore',0]])
    run.crew=state.battle.watchJob??'hold'
    await p.reload()
    await use('[data-act=continueBattle]')
    await p.waitForSelector('#game.patrolShell')
    if(!await p.isVisible('#game.exterior #sea'))await press('v')
    await tick(100)
    assert.equal(await saved(),raw)
    run.restored=await read()
    assert.deepEqual(run.live,run.restored)
    await p.close()
    return
  }
  const anchors=['#helm','#headingEdit','#speedEdit','#depthEdit','#patrolTaskNow','#clock',
    '[data-act=pause]','[data-act=rate]','[data-act=chart]','[data-act=watchHistory]','#stationsToggle']
  await p.evaluate(async selectors=>{
    await document.fonts.ready
    window.anchors=selectors.map(sel=>document.querySelector(sel))
  },anchors)
  run.steps=[]
  async function sample(label){
    const snap=await p.evaluate(selectors=>{
      const q=sel=>document.querySelector(sel)
      const box=node=>{
        if(!node?.getClientRects().length)return null
        const {x,y,width,height}=node.getBoundingClientRect()
        return [x,y,width,height]
      }
      const id=node=>node.id||node.dataset.act||node.tagName
      return {boxes:Object.fromEntries(selectors.map(sel=>[sel,box(q(sel))])),
        same:selectors.every((sel,i)=>q(sel)===window.anchors[i]),
        actions:[...document.querySelectorAll('#game button')].filter(box).map(id),
        focus:id(document.activeElement),visible:!!box(document.activeElement),
        page:q('#patrolDesk').hidden?null:q('#patrolDesk').dataset.page,
        paused:q('[data-act=pause]').classList.contains('active'),clock:q('#clock').innerText,
        orders:['heading','speed','depth'].map(k=>q('#'+k).value),
        save:localStorage.getItem('abyss.single.1')}
    },anchors)
    snap.save=snap.save&&createHash('sha256').update(snap.save).digest('hex')
    run.steps.push({label,...snap})
    console.log(width,label,snap.boxes['#helm'],snap.focus,snap.page)
    if(recordVideo)await p.waitForTimeout(450)
    if(label==='combat'||label==='paused')await p.screenshot({path:out+'/'+width+'-'+label+'.png'})
  }
  await p.locator('#stationsToggle').focus()
  await sample('paused')
  await press('c')
  await sample('combat')
  await press('c')
  await sample('return')
  if(run.steps[1].page==='Combat'){
    await press('c')
    await press('Escape')
    await sample('escape')
    await p.click('#stationsToggle')
    await p.click('#deskBody [data-act=combat]')
    await sample('pointer')
    await p.mouse.click(width/2,height/2)
    await sample('outside')
    await press('c')
    const crew=job=>p.locator('[data-act=stand'+job+']')
    const queued=async job=>assert.equal(await crew(job).getAttribute('aria-pressed'),'true')
    const camera=p.locator('[data-act=director]')
    await queued('hold')
    assert.equal(await camera.isDisabled(),reduceMotion)
    if(!reduceMotion){
      await camera.press('Enter')
      assert.equal(await camera.getAttribute('aria-pressed'),'false')
    }
    await crew('pump').press('Enter')
    await press('c')
    await press('c')
    await queued('pump')
    await crew('patch').press('Enter')
    await queued('patch')
    await press('p')
    await p.waitForSelector('#game.photo')
    await press('Escape')
    await queued('patch')
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'standpatch')
    await crew('hold').press('Enter')
    await queued('hold')
    await p.click('#depthEdit')
    assert.ok(await p.isVisible('#depthControls .draftScale'))
    await press('ArrowRight')
    await press('Escape')
    assert.ok(await p.isVisible('#combatDesk'))
    run.depth=await p.inputValue('#depth')
    assert.equal(+run.depth,+run.steps[0].orders[2])
    await press('Escape')
    assert.ok(await p.isHidden('#patrolDesk'))
    assert.equal(await p.innerText('#clock'),run.steps[0].clock)
    run.crew=['hold','pump','patch','hold']
    run.photoReturn=true
  }
  await p.close()
  if(recordVideo)await p.video().saveAs(out+'/roundtrip.webm')
}
try{
  if(process.argv.includes('--journal')){
    await play(1440,900,120,'control')
    await play(1440,900,120,'combat')
    const [a,b]=report.runs
    for(const key of ['packet','live','restored','crew'])assert.deepEqual(a[key],b[key])
    assert.deepEqual(report.errors,[])
  }else{
    await play(1440,900,120)
    await play(1920,1080,100)
    await play(1280,720,100)
    assert.deepEqual(report.errors,[])
    for(const {width,steps} of report.runs){
      const first=steps[0]
      for(const step of steps){
        const open=['combat','pointer'].includes(step.label)
        assert.ok(step.same&&step.visible)
        for(const [sel,box] of Object.entries(first.boxes)){
          const current=step.boxes[sel]
          assert.ok(box&&current&&box.every((v,i)=>Math.abs(v-current[i])<=1),width+' '+step.label+' '+sel+' moved or hidden')
        }
        assert.equal(step.page,open?'Combat':null)
        assert.equal(step.paused,true)
        assert.equal(step.clock,first.clock)
        assert.deepEqual(step.orders,first.orders)
        assert.equal(step.save,first.save)
        if(open){
          assert.equal(step.focus,'deskClose')
          for(const act of ['standhold','standpump','standpatch','director'])assert.equal(step.actions.filter(k=>k===act).length,1)
        }else assert.equal(step.focus,'stationsToggle')
      }
      assert.equal(steps.length,6)
    }
  }
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
