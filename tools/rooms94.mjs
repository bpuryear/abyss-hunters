// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/rooms94')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
import {pathToFileURL} from 'node:url'
const load=file=>import(pathToFileURL(resolve(file)).href)
const [{startEncounter},{step,order},{respond},{encodeBattle,decodeBattle}]=await Promise.all(['planner.js','sim.js','combat-watch.js','single-check.js'].map(load))
const state=startEncounter(1987,false,0,true,'ocean')
for(let n=0;n<825;n++){
  if(n===795){order(state,'patch');respond(state)}
  step(state);respond(state)
}
order(state,'pump')
const raw=encodeBattle(state,[[0,'ocean',0],[795,'patch',null],[825,'pump',null]])
assert.equal(decodeBattle(raw).state.time,825)
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
for(const [width,height] of [[1280,720]]){
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1})
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(value=>localStorage.setItem('abyss.single.1',value),raw)
  await p.reload()
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const click=async act=>{
    const el=p.locator('[data-act='+act+']:visible').last()
    const r=await el.boundingBox()
    assert.ok(r,'No '+act)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
  }
  await click('continueBattle')
  const tick=ms=>p.clock.fastForward(ms)
  const key=k=>p.keyboard.press(k)
  async function snap(label){
    await tick(80)
    const time=await p.innerText('#clock'),hint=await p.textContent('#hintText')
    const deck=await p.isVisible('#damageSheet')?await p.getAttribute('#damageSheet','data-deck'):null
    const rooms=await p.locator('.roomBar button:visible').allInnerTexts()
    summary.steps.push({label,time,hint,deck,rooms})
    console.log(label,time,hint,rooms)
    await p.screenshot({path:out+'/'+label+'.png'})
    return {time,hint}
  }
  async function press(selector){
    const el=p.locator(selector)
    assert.ok(await el.isEnabled())
    const r=await el.boundingBox()
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
  }
  await key('d')
  await p.waitForSelector('#damageSheet[data-ready=true] canvas')
  await snap('flooded')
  await press('[data-focus-pump="2"]')
  await key('d')
  await snap('support')
  await key('Escape')
  await click('nextEvent')
  for(let i=0;i<4&&!await p.isVisible('[data-act=pause].active');i++)await tick(1000)
  const reopened=await snap('reopened')
  assert.match(reopened.time,/^14:13/)
  assert.match(reopened.hint,/Stores reopened/)
  await key('Shift+d')
  await p.waitForSelector('#damageSheet[data-ready=true] canvas')
  await snap('drained')
  await press('[data-room="2"]')
  await snap('stores')
  await press('[data-support="2"]')
  if(!await p.isVisible('#damageSheet'))await key('Shift+d')
  await p.waitForSelector('#damageSheet[data-ready=true] canvas')
  await press('[data-room="0"]')
  await p.evaluate(()=>document.querySelector('.cutawayScene canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await p.waitForSelector('.cutawayScene svg')
  assert.equal(await p.evaluate(()=>document.querySelector('#damageSheet').style.getPropertyValue('--station2')),'')
  assert.match(await p.innerText('.roomBar [data-room="2"]'),/Assigned/)
  await snap('plan')
  await p.close()
}
assert.deepEqual(summary.errors,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(summary,null,2))
  await b.close()
}
