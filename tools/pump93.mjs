// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/pump93')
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
for(const [width,height] of [[1280,720],[1024,600]]){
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
  await p.keyboard.press('d')
  async function snap(label){
    await p.clock.fastForward(80)
    const line=await p.locator('.pumpPanel').allInnerTexts()
    summary.steps.push({width,label,line})
    console.log(width,label,line)
    if(['auto','trim','support'].includes(label))await p.screenshot({path:out+'/'+width+'-'+label+'.png'})
    return line.join('')
  }
  const auto=await snap('auto')
  if(!process.env.BASELINE){
    assert.match(auto,/Stores \+106s/)
    const choose=async i=>{
      const el=p.locator('[data-focus-pump="'+i+'"]')
      const r=await el.boundingBox()
      await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
      assert.equal(await el.getAttribute('aria-pressed'),'true')
    }
    await choose(2)
    assert.match(await snap('trim'),/Stores \+28s/)
    await p.keyboard.press('d')
    assert.match(await snap('support'),/Stores \+28s/)
    await choose(-1)
    assert.equal(await p.locator('.pumpPanel').innerText(),auto)
    await choose(2)
    await p.keyboard.press('Escape')
    await click('menu')
    await click('saveBattle')
    await click('replaceBattle')
    await p.getByRole('heading',{name:'Battle saved'}).waitFor()
    await p.reload()
    await click('continueBattle')
    await p.keyboard.press('Shift+d')
    assert.match(await snap('reload'),/Stores \+28s/)
    await click('sheetClock')
    for(let n=0;n<8;n++)await p.clock.fastForward(200)
    assert.match(await snap('live'),/Stores \+27s/)
  }
  await p.close()
}
assert.deepEqual(summary.errors,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(summary,null,2))
  await b.close()
}
