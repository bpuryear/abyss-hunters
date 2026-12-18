// #397 #60 #385 #102 #389. Compare compact Watch against live crew decisions.
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'
import {captainKey,loadCaptain,saveWar} from '../captain-save.js'

const {BUILD='dist/Abyss.html',OUT='results/watch-decision'}=process.env
const body=await readFile(BUILD),baseline=process.argv.includes('--baseline')
const hash=data=>createHash('sha256').update(data).digest('hex')
const report={baseline,build:hash(body),runs:[],errors:[],passed:false}
await mkdir(OUT,{recursive:true})
// Advance the archived flight through patch completion and the Sonar report.
async function huntJournals(){
  const storage={raw:(await readFile('docs/evidence/flight-watch/before.json','utf8')).trim(),
    getItem(){return this.raw},setItem(_,value){this.raw=value}}
  const {career,replay:{state,inputs}}=loadCaptain(storage)
  function save(){
    assert.ok(saveWar(career,[],state,inputs,storage.raw,storage).ok)
    return storage.raw
  }
  while(state.time<144){
    assert.ok(!state.result)
    step(state)
    respond(state)
  }
  const before=save()
  record(inputs,state,'breakOff',null)
  assert.ok(order(state,'breakOff'))
  const expected=save()
  await writeFile(OUT+'/before.json',before+'\n')
  await writeFile(OUT+'/after.json',expected+'\n')
  return {before,expected}
}
const hunt=process.argv.includes('--hunt')?await huntJournals():null
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
report.browser=browser.version()

function measure(){
  const find=selector=>document.querySelector(selector)
  const rect=node=>{
    const {left,top,right,bottom}=node.getBoundingClientRect()
    return {left,top,right,bottom}
  }
  const panel=rect(find('#panel'))
  const box=node=>{
    const r=rect(node)
    return {...r,overlap:Math.max(0,Math.min(panel.right,r.right)-Math.max(panel.left,r.left))*
      Math.max(0,Math.min(panel.bottom,r.bottom)-Math.max(panel.top,r.top)),
      visible:node.checkVisibility({visibilityProperty:true,opacityProperty:true})&&
        r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.right>r.left&&r.bottom>r.top}
  }
  return {side:find('#watchHistory').dataset.side,time:+find('#logClock').value,
    panel,crew:box(find('#crewCall')),helm:box(find('#helm')),
    buttons:[...document.querySelectorAll('#crewCall button')].filter(b=>b.checkVisibility({visibilityProperty:true}))
      .map(b=>({label:b.innerText,...box(b)}))}
}
async function run(width,height,scale,fixture,views=['chart','sea']){
  const raw=hunt?.before??(await readFile('docs/evidence/incoming-watch/'+fixture+'.json','utf8')).trim()
  const origin='http://localhost',url=origin+'/play',options={scale,muted:true,reduceMotion:true}
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify(options)}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const state=()=>p.evaluate(()=>({
    clock:document.querySelector('#clock').textContent,
    paused:document.querySelector('#top [data-act=pause]').classList.contains('active'),
    focus:document.activeElement.dataset.act||document.activeElement.id,
    exterior:document.querySelector('#game').classList.contains('exterior'),
    crew:document.querySelector('#crewCall').innerText
  }))
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await p.locator('#continueCareer').press('Enter')
    const watch=p.locator('#top [data-act=watchHistory]')
    for(const view of views){
      if(view==='sea'){
        await p.keyboard.press('v')
        await p.waitForSelector('#game.exterior #sea:visible')
      }
      await watch.focus()
      const row={width,height,options,fixture,save:hash(raw),view,before:await state()}
      report.runs.push(row)
      assert.ok(row.before.paused)
      await watch.press('Enter')
      await p.waitForSelector('#panel[open] #watchHistory')
      assert.equal((await state()).focus,'logClock')
      const open=row.open=await p.evaluate(measure)
      console.log(width,fixture,view,open.side,open.crew.overlap,open.helm.overlap,open.buttons.map(b=>b.label))
      await p.screenshot({path:OUT+'/'+width+'-'+fixture+'-'+view+'.jpg',quality:90})
      if(!baseline){
        row.hint=await p.evaluate(()=>getComputedStyle(document.querySelector('#crewCall'),'::after').content)
        assert.match(row.hint,/Close Watch to respond while paused/)
        assert.match(await p.getAttribute('#logClock','aria-describedby'),/\bwatchDecision\b/)
        assert.equal(await p.textContent('#watchDecision'),row.before.crew+' Close Watch to respond while paused.')
      }
      const action=hunt?/break off/i:fixture==='close'?/evade/i:/patch/i
      assert.ok(open.buttons.some(b=>action.test(b.label)))
      await p.keyboard.press('ArrowLeft')
      row.review=await p.evaluate(measure)
      assert.equal(row.review.side,open.side)
      for(const layout of [open,row.review]){
        assert.equal(layout.helm.overlap,0)
        for(const area of [layout.crew,...layout.buttons]){
          assert.ok(area.visible)
          if(!baseline)assert.equal(area.overlap,0)
        }
      }
      const opposite=open.side==='right'?'left':'right'
      for(const [step,side] of [['move',opposite],['expand','wide'],['compact',opposite]]){
        await p.locator(step==='move'?'[data-log-edge]':'[data-log-size]').press('Enter')
        row[step]=await p.evaluate(measure)
        assert.equal(row[step].side,side)
        assert.equal(row[step].time,open.time-1)
      }
      if(hunt)await p.screenshot({path:OUT+'/'+width+'-hunt-'+view+'-moved.jpg',quality:90})
      await p.keyboard.press('Escape')
      await p.clock.fastForward(1500)
      row.after=await state()
      assert.deepEqual(row.after,row.before)
      const journal=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
      assert.equal(await journal(),raw)
      if(hunt){
        const button=p.locator('#crewCall [data-act=breakOff]')
        assert.match(row.after.crew,/Hunt continues either way/)
        await button.press('Enter')
        assert.ok(!await button.isVisible())
        row.ordered=await state()
        await p.keyboard.press('Escape')
        await p.locator('[data-act=leaveCareer]:visible').press('Enter')
        await p.locator('[data-act=saveCaptainExit]:visible').press('Enter')
        await p.waitForSelector('#continueCareer:visible')
        const saved=await journal()
        assert.equal(saved,hunt.expected)
        row.saved=hash(saved)
        await p.reload()
        await p.focus('#continueCareer')
        row.title=await p.innerText('#menuHint')
        assert.match(row.title,/Helicopter still hunting/)
        assert.match(row.title,/Hold fire until port/)
        await p.locator('#continueCareer').press('Enter')
        row.restored=await state()
        assert.ok(row.restored.paused)
        assert.equal(row.restored.clock,row.before.clock)
        assert.equal(row.restored.crew,row.ordered.crew)
        assert.ok(!await button.isVisible())
        assert.equal(await journal(),saved)
        await p.screenshot({path:OUT+'/'+width+'-hunt-'+view+'-restored.jpg',quality:90})
      }
    }
  }finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])
    if(hunt)for(const view of ['chart','sea'])await run(...size,'hunt',[view])
    else for(const fixture of ['close','continue-after'])await run(...size,fixture)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(OUT+'/report.json',JSON.stringify(report,null,2)+'\n')
}
