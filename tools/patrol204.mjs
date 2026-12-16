// Compare with BUILD=../Abyss-0.203.0.html. Override OUT or CHROME as needed.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BUILD?.endsWith('Abyss-0.203.0.html')??false
const out=process.env.OUT||'docs/evidence/core204/'+(baseline?'before':'play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const log={baseline,runs:[],sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[]}
async function check(viewport){
  const run={viewport}
  log.runs.push(run)
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector){
    const r=await p.locator(selector+':visible').boundingBox()
    assert.ok(r,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(2,2)
    await tick(120)
  }
  const snap=name=>p.screenshot({path:out+'/'+name+'.jpg',quality:70})
  const paused=()=>p.isVisible('[data-act=pause].active')
  const key=async k=>{await p.keyboard.press(k);await tick(120)}
  async function save(replace=false){
    await click('[data-act=menu]')
    if(!baseline)assert.equal(await p.innerText('#panel button:focus'),'Resume')
    await click('[data-act=saveBattle]')
    if(replace)await click('[data-act=replaceBattle]')
    await p.locator('#panel[open] h2').filter({hasText:'Battle saved'}).waitFor({timeout:10000})
    return p.evaluate(()=>localStorage.getItem('abyss.single.1'))
  }
  await click('[data-act=planner]')
  await p.fill('#encounterNumber','7')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  assert.equal(await p.isVisible('#longPatrol'),!baseline)
  if(!baseline){
    assert.equal(await p.getAttribute('#longPatrol','aria-pressed'),'false')
    await click('#longPatrol')
    assert.equal(await p.getAttribute('#longPatrol','aria-pressed'),'true')
  }
  run.setup=await p.innerText('#planner')
  const launch='[data-act=launchPlan]'
  const rect=await p.locator(launch).boundingBox()
  await snap('setup')
  assert.ok(rect.y+rect.height<=viewport.height)
  await click(launch)
  await p.waitForSelector('#sea:visible',{timeout:10000})
  if(!await paused())await key('Space')
  await key('v')
  assert.ok(await paused())
  run.opening=await p.innerText('#clock')
  run.mode=await p.innerText('#helmMode')
  assert.match(run.mode,/Manual/)
  run.start=await save()
  const [version,seed,,inputs]=JSON.parse(run.start)
  assert.equal(version,baseline?95:103)
  assert.equal(seed,7)
  assert.equal(inputs[0][1],baseline?'ocean199-2':'ocean207-2')
  if(baseline)return
  const {decodeBattle,encodeBattle,record}=await import('../single-check.js')
  const {step,order}=await import('../sim.js')
  const {respond}=await import('../combat-watch.js')
  const trip=decodeBattle(run.start)
  const s=trip.state
  assert.equal(s.battle.patrol204,true)
  assert.equal(s.deadline,7200)
  order(s,'speed',0)
  record(trip.inputs,s,'speed',0)
  while(s.time<1319&&!s.result){step(s);respond(s)}
  assert.equal(s.time,1319)
  run.fixture=encodeBattle(s,trip.inputs)
  await p.evaluate(raw=>localStorage.setItem('abyss.single.1',raw),run.fixture)
  const resume=async()=>{
    await p.reload()
    await click('[data-act=continueBattle]')
    await p.waitForSelector('#map:visible')
    assert.ok(await paused())
    assert.ok(!await p.isVisible('#panel[open]'))
    return p.innerText('#clock')
  }
  run.before=await resume()
  assert.match(run.before,/21:59/)
  await snap('before')
  await key('Space')
  for(let i=0;i<4;i++){
    if(await paused())await key('Space')
    await tick(1000)
  }
  if(!await paused())await key('Space')
  run.after=await p.innerText('#clock')
  assert.ok(!await p.isVisible('#panel[open]'))
  await snap('after')
  await key('k')
  run.log=await p.innerText('#panel')
  assert.equal(run.log.split("Assignment expired").length,2)
  await snap('log')
  await key('Escape')
  run.saved=await save(true)
  const final=decodeBattle(run.saved).state
  assert.ok(final.time>1320&&!final.result)
  assert.equal(final.battle.expiredAt,1320)
  assert.equal(final.seed,s.seed)
  assert.equal(final.log.filter(line=>line.includes("Assignment expired")).length,1)
  for(const field of ["targetSpeed","targetHeading","targetDepth"])assert.equal(final[field],s[field])
  run.restored=await resume()
  assert.equal(run.restored,run.after)
  run.phase=await p.innerText('#phase')
  run.task=await p.innerText('#objective')
  assert.equal(run.phase,'FREE PATROL')
  assert.match(run.task,/Optional return/)
  assert.doesNotMatch(run.task,/expired/i)
  run.labels=await p.locator('#clock').evaluate(el=>({
    caption:getComputedStyle(el,'::before').content,
    text:el.getAttribute('aria-label'),
    fits:el.getBoundingClientRect().bottom<=document.querySelector('#top').getBoundingClientRect().bottom+1
  }))
  assert.match(run.labels.caption,/ELAPSED +LIMIT/)
  assert.equal(run.labels.text,'Elapsed '+run.restored.split(' / ')[0]+', patrol limit 120:00')
  assert.ok(run.labels.fits)
  await snap('restored')
}
try{
  await check({width:1152,height:720})
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
