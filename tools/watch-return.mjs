// npm run build && npm run offline && node tools/watch-return.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
const out=process.env.OUT||'results/watch-return'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const url='http://localhost/play',viewport={width:1280,height:720}
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),viewport,runs:[],errors:[]}
async function check(seek){
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[{name:'abyss.single.1',value:fixture}]}]}})
  const id=seek?'seek':'4x',run={id}
  report.runs.push(run)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.setDefaultTimeout(30000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  const tick=ms=>p.clock.fastForward(ms)
  const click=async sel=>{
    const point=await p.locator(sel).evaluate(el=>{
      el.scrollIntoView({block:'nearest'})
      const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
      if(!el.contains(document.elementFromPoint(x,y)))throw Error('blocked '+el.outerHTML.slice(0,160))
      return {x,y}
    })
    await p.mouse.click(point.x,point.y)
  }
  async function snap(stage){
    const state=await p.evaluate(()=>{
      const q=sel=>document.querySelector(sel)
      return {
        clock:q('#clock').innerText,rate:q('[data-rate].active')?.dataset.rate,
        seek:q('[data-act=nextEvent]').classList.contains('active'),
        paused:!!q('[data-act=pause].active'),exterior:q('#game').classList.contains('exterior'),
        helm:['heading','speed','depth'].map(id=>q('#'+id).value),
        review:q('#panel[open] #watchReading')?.innerText,
        close:q('#panel[open] [data-act=close]')?.innerText,
        header:q('#panel[open] header')?.innerText
      }
    })
    run[stage]=state
    console.log(id,stage,state.clock,state.close||'')
    await p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:85})
    assert.deepEqual(state.helm,['36','0','38'])
  }
  await click('[data-act=continueBattle]')
  await tick(200)
  await snap('opening')
  if(await p.locator('#game.patrolShell').count())await click('[data-act=rate]')
  if(seek)await click('[data-act=nextEvent]')
  else{
    await click('[data-rate="4"]')
    await click('[data-act=pause]')
  }
  const dt=seek?64:500
  await tick(dt)
  await snap('before')
  await p.keyboard.press('k')
  await tick(50)
  await click('#allLog [data-time="12"]')
  await tick(2000)
  await snap('held')
  if(seek)await click('#panel [data-act=close]')
  else await p.keyboard.press('Escape')
  await tick(16)
  await snap('return')
  await tick(dt)
  await snap('after')
  assert.match(run.before.clock,/^03:26/)
  assert.match(run.held.review,/Review 00:12/)
  assert.match(run.held.header,/03:14 EARLIER/)
  assert.equal(run.held.clock,run.before.clock)
  assert.equal(run.return.clock,run.before.clock)
  assert.match(run.after.clock,/^03:28/)
  for(const phase of ['before','return','after']){
    assert.equal(run[phase].rate,seek?'32':'4')
    assert.equal(run[phase].seek,seek)
    assert.equal(run[phase].paused,false)
    assert.equal(run[phase].exterior,false)
  }
  assert.match(run.held.close,/03:26/)
  assert.match(run.held.close,seek?/next event/i:/4×/)
  assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),fixture)
  await p.close()
}
try{
  for(const seek of [false,true])await check(seek)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2))
  await browser.close()
}
