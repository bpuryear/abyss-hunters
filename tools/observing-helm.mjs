// #381. The alternate label exists only for a paired screenshot in this test.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle,encodeBattle} from '../single-check.js'
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import {respond} from '../combat-watch.js'

const out=process.env.OUT||'results/observing-helm'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const report={sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
async function play(width,height,scale,seed=4){
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  const run={width,height,scale}
  report.runs.push(run)
  const use=s=>p.locator(s+':visible').press('Enter'),press=k=>p.keyboard.press(k)
  const tick=ms=>p.clock.fastForward(ms)
  const shot=name=>p.screenshot({path:out+'/'+width+'-'+name+'.png'})
  const read=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s)
    return {view:q('#watch span').textContent,clock:q('#clock').innerText,
      actual:q('#headingVal').innerText,paused:!!q('[data-act=pause].active'),
      orders:['heading','speed','depth'].map(key=>+q('#'+key).value)}
  })
  for(const s of ['#newPatrol','[data-act=planner]','[data-mission=drill]','#advancedPlan'])await use(s)
  assert.equal(await p.inputValue('#transitHull'),'')
  await p.fill('#encounterNumber',String(seed))
  await use('#advancedPlan')
  await use('[data-act=launchPlan]')
  await p.waitForSelector('#game.patrolShell')
  await tick(100)
  await press('Space')
  await p.waitForSelector('[data-act=pause].active')
  if(!await p.isVisible('#game.exterior #sea'))await press('v')
  await use('#stationsToggle')
  await p.getByRole('button',{name:'Contacts',exact:true}).press('Enter')
  if(process.argv.includes('--stations')){
    // Verify the helm still belongs to Sable when the camera follows another vessel.
    const row=p.locator(seed===4?'#unitList [data-unit=C06]':'#unitList [data-unit=P9]')
    run.contact=await row.innerText()
    assert.match(run.contact,seed===4?/Tern/:/Oberon/)
    await row.press('Enter')
    if(await p.isVisible('#patrolDesk'))await press('Escape')
    await tick(1200)
    run.start=await read()
    assert.match(run.start.view,seed===4?/Tern/:/Transit/)
    await use('#headingEdit')
    await press('ArrowRight')
    await press('Escape')
    run.after=await read()
    assert.deepEqual(run.after,{...run.start,orders:[37,9,38]})
    await shot(seed+'-heading')
    console.log(width,run.after.view)
    await p.close()
    return
  }
  await use('#unitList [data-unit=C06]')
  if(await p.isVisible('#patrolDesk'))await press('Escape')
  await tick(1200)
  await press('Space')
  await tick(1000)
  run.start=await read()
  assert.match(run.start.view,/Tern/)
  assert.equal(run.start.clock,'00:01')
  assert.deepEqual(run.start.orders,[36,9,38])
  await shot('original')
  const notice=p.locator('#helm .instrument:has(#heading) .edgeNotice')
  const original=await notice.innerText()
  assert.equal(original,'Manual helm')
  const bounds=()=>p.locator('#helm [data-helm-edit]').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().toJSON()))
  const before=await bounds()
  const measure=text=>notice.evaluate((el,text)=>{
    el.textContent=text
    const r=el.getBoundingClientRect(),box=el.closest('.instrument').getBoundingClientRect()
    return {text:el.innerText,width:r.width,height:r.height,line:parseFloat(getComputedStyle(el).lineHeight),
      inside:r.right<=box.right&&r.bottom<=box.bottom&&el.scrollWidth<=el.clientWidth+1}
  },text)
  run.label=await measure('Sable · Manual')
  assert.deepEqual(await bounds(),before)
  await shot('named')
  await notice.evaluate((el,label)=>el.textContent=label,original)
  await press('Space')
  await use('#headingEdit')
  for(let i=0;i<5;i++)await press('ArrowRight')
  await press('Escape')
  run.ordered=await read()
  assert.deepEqual(run.ordered,{...run.start,paused:true,orders:[41,9,38]})
  await press('Space')
  await tick(1000)
  await tick(1000)
  await press('Space')
  run.turn=await read()
  assert.match(run.turn.view,/Tern/)
  assert.notEqual(run.turn.actual,run.start.actual)
  await shot('turn')
  run.long=await measure('Sable · Manual helm')
  run.short=await measure('Sable · Manual')
  await shot('turn-named')
  await measure(original)
  for(const label of [run.label,run.short])assert.ok(label.inside&&label.height<=label.line+1)
  assert.deepEqual(await bounds(),before)
  await press('Home')
  await tick(1200)
  run.home=await read()
  assert.match(run.home.view,/Sable/)
  assert.deepEqual(run.home,{...run.turn,view:run.home.view})
  await shot('home')
  await press('Escape')
  await use('[data-act=quit]')
  await use('[data-act=leaveBattle]')
  await p.waitForSelector('[data-act=continueBattle]:visible')
  const journal=()=>p.evaluate(()=>localStorage.getItem('abyss.single.1'))
  const raw=await journal()
  run.packet=JSON.parse(raw)
  console.log(width,run.long,run.short)
  assert.deepEqual(run.packet[3],[[0,'offshore',0],[0,'select','C06'],[1,'heading',41]])
  const {state,inputs}=decodeBattle(raw)
  assert.equal(encodeBattle(state,inputs),raw)
  const control=startEncounter(4,false,0,true,true)
  while(control.time<state.time){step(control);respond(control)}
  const tern=s=>s.contacts.find(c=>c.id==='C06')
  assert.equal(tern(state).name,'Tern')
  assert.deepEqual(tern(state),tern(control))
  assert.notEqual(state.heading,control.heading)
  await p.reload()
  await use('[data-act=continueBattle]')
  await p.waitForSelector('#game.patrolShell')
  assert.equal(await p.textContent('#clock'),run.home.clock)
  assert.equal(await p.inputValue('#heading'),'41')
  assert.equal(await journal(),raw)
  run.restored=true
  await p.close()
}
try{
  report.browser=browser.version()
  if(process.argv.includes('--stations')){
    for(const seed of [4,53]){
      await play(1440,900,120,seed)
      await play(1920,1080,100,seed)
    }
  }else{
    await play(1440,900,120)
    await play(1920,1080,100)
    assert.deepEqual(report.runs[0].packet,report.runs[1].packet)
  }
  assert.deepEqual(report.errors,[])
}finally{
  await browser.close()
  await writeFile(out+'/results.json',JSON.stringify(report,null,2)+'\n')
}
