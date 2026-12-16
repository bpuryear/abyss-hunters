// BUILD=/tmp/watch177.html OUT=/tmp/watch-back-old node tools/watch-back-live.mjs --baseline
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
const out=process.env.OUT||'results/watch-back-live'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const url='http://localhost/play',viewport={width:1280,height:720}
const baseline=process.argv.includes('--baseline')
const report={baseline,losses:[],browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),viewport,runs:[],errors:[]}
async function check(){
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[{name:'abyss.single.1',value:fixture}]}]}})
  const id='4x',run={id}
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
        focus:document.activeElement.id||document.activeElement.dataset.act||document.activeElement.dataset.time,
        ring:document.activeElement.matches(':focus-visible'),
        query:q('#panel[open] #reportSearch')?.value,
        rows:document.querySelectorAll('#panel[open] #allLog [data-time]:not([hidden])').length,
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
  await click('[data-rate="4"]')
  await click('[data-act=pause]')
  await tick(500)
  await snap('before')
  const press=k=>p.keyboard.press(k)
  await press('k')
  await tick(50)
  await snap('watch')
  await press('/')
  await p.keyboard.type('00:12')
  await press('Enter')
  await snap('review')
  assert.equal(run.review.focus,'12')
  assert.equal(run.review.query,'00:12')
  assert.match(run.review.review,/Review 00:12/)
  assert.ok(run.review.rows>0&&run.review.rows<run.watch.rows)
  run.tabs=0
  while(!await p.locator('#panel [data-act=close]:focus-visible').count()){
    assert.ok(run.tabs++<10,'Back not reachable')
    await press('Tab')
  }
  await tick(2000)
  await snap('back')
  assert.match(run.back.close,/03:26.*4×/)
  assert.equal(run.back.query,'00:12')
  assert.equal(run.back.clock,run.before.clock)
  await press('Escape')
  await tick(16)
  await snap('firstEscape')
  await tick(500)
  await snap('elapsed')
  if(!run.firstEscape.close){
    report.losses.push('Escape on Back closed filtered Watch and resumed at 4×')
    assert.match(run.elapsed.clock,/^03:28/)
  }else{
    for(const state of [run.firstEscape,run.elapsed]){
      assert.equal(state.clock,run.before.clock)
      assert.equal(state.query,'')
      assert.equal(state.rows,run.watch.rows)
      assert.equal(state.focus,'reportSearch')
      assert.ok(state.ring)
      assert.match(state.review,/Review 00:12/)
    }
    await press('Escape')
    await tick(16)
    await snap('return')
    assert.equal(run.return.close,undefined)
    assert.equal(run.return.clock,run.before.clock)
    await tick(500)
    await snap('after')
    assert.match(run.after.clock,/^03:28/)
  }
  assert.match(run.before.clock,/^03:26/)
  for(const state of [run.before,run.return||run.firstEscape,run.after||run.elapsed]){
    assert.equal(state.rate,'4')
    assert.equal(state.seek,false)
    assert.equal(state.paused,false)
    assert.equal(state.exterior,false)
  }
  assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),fixture)
  run.journalUnchanged=true
  await p.close()
}
try{
  await check()
  assert.deepEqual(report.errors,[])
  report.passed=!report.losses.length
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
