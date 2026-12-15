// BASELINE=1 checks the previous standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'
const baseline=process.env.BASELINE==='1'
const body=await readFile(process.env.BUILD||(baseline?'../Abyss-0.143.0.html':'dist/Abyss.html'))
const out=process.env.OUT||('/tmp/kelda145'+(baseline?'-old':''))
await mkdir(out,{recursive:true})
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas']})
const log={baseline,viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:b.version(),steps:[],errors:[]}
try{
  const p=await b.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector){
    const el=p.locator(selector+':visible')
    const r=await el.boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=viewport.width+1&&r.y+r.height<=viewport.height+1,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(2,2)
    await tick(125)
  }
  const shot=async name=>{
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.screenshot({path:out+'/'+name+'.jpg',quality:78})
    log.steps.push(name)
  }
  const act=key=>click('[data-act='+key+']')
  const panel=()=>p.innerText('#panel')
  await act('planner')
  await shot('setup')
  if(!baseline){
    const brief=value=>click('[data-brief='+value+']')
    await brief('kelda')
    await click('#drawPlan')
    assert.equal(await p.getAttribute('[data-brief=kelda]','aria-pressed'),'true')
    await brief('watch')
    await brief('battle')
    await brief('kelda')
    await p.fill('#encounterNumber','15')
    await click('[data-helm=manual]')
    await click('[data-route=outer]')
    assert.match(await panel(),/Prevent Kelda’s delivery by 11:00 · Return via Outer reach/)
    await shot('kelda')
    await act('launchPlan')
    await tick(1000)
    await act('menu')
    assert.match(await panel(),/Kelda.*Outer reach.*manual/)
    await act('saveBattle')
    await p.waitForFunction(()=>!!localStorage.getItem('abyss.single.1'),null,{polling:25,timeout:4000})
    const save=()=>p.evaluate(()=>localStorage.getItem('abyss.single.1'))
    const raw=await save()
    log.packet=JSON.parse(raw)
    assert.deepEqual(log.packet[3][0],[0,'kelda147',1,'manual'])
    assert.equal(decodeBattle(raw).state.battle.rival,'Kelda')
    await p.reload()
    await act('continueBattle')
    await shot('restored')
    await act('menu')
    assert.match(await panel(),/Kelda.*Outer reach.*manual/)
    await act('restart')
    await act('replay')
    await act('menu')
    assert.match(await panel(),/Kelda.*Outer reach.*manual/)
    await act('newBattle')
    await act('nextWatch')
    await act('menu')
    assert.doesNotMatch(await panel(),/Kelda/)
    assert.equal(await save(),raw)
    log.steps.push('restart','switch to watch','unchanged save')
  }
  assert.deepEqual(log.errors,[])
  console.log(log)
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
}finally{await b.close()}
