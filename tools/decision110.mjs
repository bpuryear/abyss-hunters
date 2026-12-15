// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/decision110')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=1280,height=720
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=()=>p.clock.fastForward(150)
  const act=name=>p.locator('[data-act="'+name+'"]:visible').last()
  const baseline=summary.baseline=process.env.BASELINE==='1'
  async function click(el){
    const r=await el.boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,'Control clipped: '+el)
    assert.ok(await el.evaluate(e=>{
      const r=e.getBoundingClientRect()
      return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }),'Control obscured: '+el)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await tick()
  }
  const paused=()=>p.isVisible('[data-act=pause].active')
  let expected='02:12'
  async function shot(name){
    await p.mouse.move(1,1)
    await tick()
    const info=await p.evaluate(()=>{
      const read=q=>document.querySelector(q)?.innerText
      return {clock:read('#clock'),alert:read('#hint'),sheet:read('#panel[open] #convoySheet'),
        helm:['heading','speed','depth'].map(id=>document.getElementById(id).value),
        watch:read('#watch'),exterior:document.querySelector('#game').classList.contains('exterior')}
    })
    summary.steps.push({name,...info})
    if(name!=='back')await p.screenshot({path:resolve(out,'incident-'+name+'.jpg'),quality:84})
    console.log(name,info.clock,info.exterior?info.watch:info.alert)
    assert.equal(info.clock.slice(0,5),expected)
    assert.ok(await paused())
    assert.equal(info.exterior,name.endsWith('follow'))
    return info
  }
  await click(act('ocean'))
  await p.keyboard.press('Space')
  await p.waitForSelector('#sea:visible')
  await click(act('chart'))
  await click(act('nextEvent'))
  for(let n=0;n<20&&!await paused();n++)await p.clock.fastForward(1000)
  const alert=await shot('alert')
  assert.match(alert.alert,/Bergen/i)
  const report=act('incidentReport')
  if(baseline&&!await report.count()){
    summary.fallback='Missing report button. Used I and selected Bergen.'
    await p.keyboard.press('i')
    await tick()
    await click(p.locator('#convoySheet [data-inspect=G2]'))
  }else{
    assert.ok(await report.isVisible(),'Incident report button absent')
    await click(report)
  }
  const inspected=await shot('report')
  assert.ok(await p.isVisible('#panel[open] #convoySheet'))
  assert.equal(await p.getAttribute('#convoySheet [data-inspect=G2]','aria-pressed'),'true')
  assert.match(await p.innerText('#memberReport'),/Bergen/i)
  assert.match(await p.innerText('#cameraName'),/Sable/i)
  assert.match(await p.innerText('#memberHistory'),/02:12[\s\S]*engine trouble/i)
  assert.deepEqual(inspected.helm,alert.helm)
  await p.keyboard.press('Escape')
  const back=await shot('back')
  assert.ok(await p.isHidden('#panel')&&await p.isVisible('#map'))
  assert.equal(back.alert,alert.alert)
  assert.deepEqual(back.helm,alert.helm)
  if(!baseline){
    await p.keyboard.press('i')
    assert.equal(await p.getAttribute('#convoySheet [data-inspect=G2]','aria-pressed'),'true')
    await p.keyboard.press('Escape')
    await tick()
  }
  await click(p.locator('#inspectConvoy'))
  await p.waitForSelector('#sea:visible')
  const follow=await shot('follow')
  assert.match(follow.watch,/Bergen/i)
  assert.deepEqual(follow.helm,alert.helm)
  await click(act('chart'))
  await p.keyboard.press('n')
  for(let n=0;n<32&&!await paused();n++)await p.clock.fastForward(1000)
  expected=(await p.innerText('#clock')).slice(0,5)
  assert.ok(expected>'02:12')
  const decision=await shot('decision')
  if(process.env.EXPECT)assert.equal(expected,process.env.EXPECT)
  if(!baseline)assert.match(decision.alert,/Fjord/i)
  await p.keyboard.press('i')
  await tick()
  const leader=p.locator('#convoySheet [data-inspect=G1]')
  summary.openedOn=await p.getAttribute('#convoySheet [aria-pressed=true]','data-inspect')
  assert.equal(summary.openedOn,'G1')
  const sheet=await shot('leader')
  assert.equal(await leader.getAttribute('aria-pressed'),'true')
  assert.match(await p.innerText('#memberReport'),/Fjord/i)
  assert.match(sheet.sheet,/Bergen now sets the pace/)
  assert.match(sheet.sheet,/11:00/)
  assert.deepEqual(sheet.helm,decision.helm)
  summary.history=await p.innerText('#memberHistory')
  summary.overflow=await p.locator('#panel').evaluate(el=>[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
  assert.deepEqual(summary.overflow,[0,0])
  await click(act('followCivilian'))
  await p.waitForSelector('#sea:visible')
  const scene=await shot('leader-follow')
  assert.match(scene.watch,/Fjord/i)
  assert.deepEqual(scene.helm,decision.helm)
  assert.deepEqual(summary.errors,[])
  console.log('PASS')
}finally{
  await b.close()
  await writeFile(resolve(out,'incident.json'),JSON.stringify(summary,null,2)+'\n')
}
