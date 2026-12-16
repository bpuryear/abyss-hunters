// BUILD=... OUT=... [BEFORE=.../report.json] node tools/keel-patrol.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startEncounter} from '../planner.js'
import {regions,vesselFor} from '../regions.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'
import {encodeBattle,decodeBattle} from '../single-check.js'

const out=process.env.OUT||'results/keel-patrol'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const viewport={width:1280,height:720}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],bytes:0}

// The clean control reverses the same dive one second before contact.
function patrol(seed,release,level){
  const mode=seed===1943?'ocean207-0':'ocean207-2'
  const s=startEncounter(seed,false,0,true,mode,'manual')
  s.battle.wake.automatic=true
  const inputs=[[0,mode,0,'manual'],[0,'depth',220],[release,'depth',38]]
  order(s,'depth',220)
  while(s.time<160){
    step(s)
    respond(s)
    assert.ok(!s.result)
    if(s.time===release)order(s,'depth',38)
  }
  const journal=encodeBattle(s,inputs)
  const {state,breaches}=decodeBattle(journal)
  assert.deepEqual(state,s)
  assert.equal(state.depth,38)
  assert.equal(breaches.silt.length,0)
  const marks=breaches.grounding
  assert.equal(marks.length,level==='clean'?0:1)
  if(marks.length){
    const {severity,bay,changed}=marks[0]
    assert.equal(bay,seed===1943?2:0)
    assert.equal(changed,release)
    assert.ok(level==='light'?severity>0&&severity<.30:level==='medium'?severity>.5&&severity<.6:severity===1)
  }
  // The route selects terrain only. Both single battles use theatre 2.
  const {c,relief164}=state.battle
  assert.equal(c.region,2)
  assert.equal(relief164,seed===1943?0:2)
  const hull=regions[c.region].year+' '+vesselFor(c,'Sable').name
  return {seed,terrain:regions[relief164].name,hull,level,journal,marks}
}

async function capture(run){
  const page=await browser.newPage({viewport})
  page.setDefaultTimeout(15000)
  page.on('pageerror',e=>report.errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  const url='http://localhost/play'
  await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await page.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),run.journal)
  const start=new Date('2026-01-01')
  await page.clock.install({time:start})
  await page.goto(url)
  await page.clock.pauseAt(new Date(+start+60000))
  const tick=()=>page.clock.fastForward(250)
  const action=async key=>{
    await page.click('[data-act='+key+']:visible',{force:true})
    await tick()
  }
  const key=async name=>{await page.keyboard.press(name);await tick()}
  const read=()=>page.evaluate(()=>{
    const text=id=>document.getElementById(id).innerText
    return {clock:text('clock'),depth:text('depthVal'),helm:text('helmColumn'),
      paused:!!document.querySelector('[data-act=pause].active')}
  })
  const shot=async view=>{
    const path=out+'/'+run.seed+'-'+run.level+'-'+view+'.jpg'
    await page.mouse.move(2,2)
    await tick()
    const image=await page.screenshot({path,quality:90,style:'#photoTools{visibility:hidden!important}'})
    report.bytes+=image.length
  }
  await action('continueBattle')
  await page.waitForSelector('#map:visible')
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
  run.chart=await read()
  assert.ok(run.chart.paused)
  assert.match(run.chart.clock,/^02:40/)
  await key('v')
  await page.waitForSelector('#sea:visible')
  await tick()
  await shot('normal')
  await key('p')
  assert.match(await page.innerText('#subject'),/sable/i)
  await page.selectOption('#orbit','beam')
  await tick()
  await shot('beam')
  await page.selectOption('#orbit','quarter')
  await tick()
  await page.mouse.move(640,360)
  await page.mouse.down()
  await page.mouse.move(640,272,{steps:3})
  await page.mouse.up()
  for(let i=0;i<6;i++)await tick()
  await shot('oblique')
  await key('Escape')
  await key('v')
  await page.waitForSelector('#map:visible')
  assert.deepEqual(await read(),run.chart)
  await action('menu')
  await action('saveBattle')
  await action('replaceBattle')
  await page.locator('#panel[open] h2').filter({hasText:'Battle saved'}).waitFor()
  const saved=await page.evaluate(()=>localStorage.getItem('abyss.single.1'))
  assert.equal(saved,run.journal)
  assert.deepEqual(decodeBattle(saved).breaches.grounding,run.marks)
  await page.context().close()
  console.log(run.seed,run.level,run.marks[0]?.severity??0)
}

try{
  for(const [seed,releases] of [[1987,[72,74,75,77]],[1943,[45,46,47,49]]]){
    for(const [i,level] of ['clean','light','medium','heavy'].entries()){
      const run=patrol(seed,releases[i],level)
      report.runs.push(run)
      await capture(run)
    }
  }
  assert.deepEqual(report.errors,[])
  assert.ok(report.bytes<16e6)
  if(process.env.BEFORE){
    const before=JSON.parse(await readFile(process.env.BEFORE,'utf8'))
    assert.ok(before.passed)
    for(const field of ['viewport','browser','runs'])assert.deepEqual(report[field],before[field])
    report.matched=before.sha256
  }
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
