// BUILD=/tmp/hints-before.html OUT=/tmp/hints-old node tools/quick-hints.mjs --baseline
// OUT=results/quick-hints node tools/quick-hints.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const captionRun=process.argv.includes('--caption')
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||(captionRun?'results/quick-caption':'results/quick-hints')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:captionRun?'Resume during a crew acknowledgment, then wait for the Pause prompt.':'Fresh Quick launch, first-use sequence and reload. Monitor checkpoint writes including during navigation.',
  stages:{},losses:[],errors:[]}

const p=await browser.newPage({viewport:{width:1280,height:720}})
p.on('pageerror',e=>report.errors.push(e.message))
await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
report.writes=[]
p.on('console',m=>{if(m.text().startsWith('checkpoint:'))report.writes.push(m.text())})
await p.addInitScript(()=>{
  for(const method of ['setItem','removeItem']){
    const fn=Storage.prototype[method]
    Storage.prototype[method]=function(key,...args){
      if(/^abyss\.(single|long\.tab)\./.test(key))console.log('checkpoint:'+method+' '+key)
      return fn.call(this,key,...args)
    }
  }
})
const press=k=>p.keyboard.press(k)
const check=(ok,issue)=>{if(!ok)report.losses.push(issue)}
async function capture(stage){
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  const s=report.stages[stage]=await p.evaluate(()=>{
    const q=sel=>document.querySelector(sel),f=document.activeElement
    const visible=sel=>!!q(sel)?.checkVisibility({visibilityProperty:true,opacityProperty:true})
    const dismiss=q('#hint #quickHint #dismissTips')
    const hit=el=>{
      if(!el)return false
      const {x,y,width,height}=el.getBoundingClientRect()
      return width>0&&height>0&&el.contains(document.elementFromPoint(x+width/2,y+height/2))
    }
    const tip=visible('#hint #quickHint #quickTip')?q('#quickTip').innerText:
      visible('#quickHint')?getComputedStyle(q('#quickHint'),'::before').content:''
    return {caption:q('#crewCaption')?.innerText,message:q('#hintText').textContent,focus:f.id||f.dataset.act||f.tagName,ring:f.matches(':focus-visible'),tip,dismiss:hit(dismiss),
      visible:visible('#hint #quickHint'),replay:visible('#replayTips'),desk:q('#patrolDesk').hidden?null:q('#patrolDesk').dataset.page,
      progress:JSON.parse(localStorage.getItem('quickHints')),
      checkpoints:[...Object.keys(localStorage),...Object.keys(sessionStorage)].filter(k=>/^abyss\.(single|long\.tab)\./.test(k)),
      game:q('#game').hidden?null:{clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
        exterior:q('#game').classList.contains('exterior'),orders:['heading','speed','depth'].map(id=>+q('#'+id).value)}}
  })
  await p.screenshot({path:out+'/'+stage+'.jpg',quality:90})
  console.log(stage,s.tip,s.focus,s.dismiss)
  assert.deepEqual(s.checkpoints,[])
  if(s.visible)check(s.tip&&s.dismiss,stage+' incomplete hint')
  return s
}
async function start(stage){
  await p.locator('#newPatrol').press('Enter')
  await press('Enter')
  await p.waitForSelector('#game.patrolShell.exterior #sea:visible')
  const s=await capture(stage)
  assert.ok(!s.game.paused)
  return s
}
async function reload(){
  await p.reload()
  await p.waitForSelector('#newPatrol:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
}
// Begin paused, after Orders. Resuming must leave the new Pause lesson pending.
async function replayPaused(mode){
  const key=mode==='remapped'?'f':'Space'
  const expected=key==='f'?'F to pause':'Space to pause'
  await press('Escape')
  await p.locator('#panel [data-act=settings]').press('Enter')
  if(key==='f'){
    await p.selectOption('#bind-pause','KeyF')
    await p.click('#applyKey')
  }
  await p.locator('[data-section=help]').press('Enter')
  await p.locator('#replayTips').press('Enter')
  await press('Escape')
  await press('Escape')
  await p.waitForSelector('#panel',{state:'hidden'})
  const reset=await capture(mode+'-reset')
  assert.ok(reset.game.paused&&!reset.game.exterior)
  assert.deepEqual(reset.progress,{pause:false,chart:false,orders:false})
  await press('v')
  // Observe the first live frame, including any higher-priority messages.
  await p.evaluate(()=>{
    window.lessonFrames=[]
    function sample(){
      if(!document.querySelector('[data-act=pause].active')){
        const box=document.querySelector('#quickHint'),message=document.querySelector('#hintText').textContent
        window.lessonFrames.push({message,tip:box.checkVisibility()?document.querySelector('#quickTip').innerText:''})
        if(!message||window.lessonFrames.length>=120)return
      }
      requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  if(mode==='pointer')await p.click('[data-act=pause]:visible')
  else await press(key)
  await p.waitForFunction(()=>window.lessonFrames.length>0&&!window.lessonFrames.at(-1).message)
  const live=await capture(mode+'-live')
  const frames=await p.evaluate(()=>window.lessonFrames)
  live.firstFrame=frames.at(-1)
  assert.ok(frames.every(f=>!f.message||!f.tip))
  assert.ok(!live.game.paused&&live.game.exterior)
  assert.deepEqual(live.game.orders,reset.game.orders)
  check(live.firstFrame.tip===expected&&live.tip===expected,mode+' missing first live Pause')
  check(!live.progress.pause,mode+' resume retired Pause')
  await reload()
  const fresh=await start(mode+'-reload')
  check(!fresh.progress.pause&&fresh.tip===expected,mode+' missing Pause after reload')
  await press(key)
  const stopped=await capture(mode+'-stopped')
  assert.ok(stopped.game.paused&&stopped.progress.pause)
  assert.equal(stopped.tip,'V to open Chart')
  await press(key)
  const running=await capture(mode+'-running')
  assert.ok(!running.game.paused&&running.progress.pause)
  assert.equal(running.tip,stopped.tip)
  await press(key)
  await press('v')
  await p.locator('#patrolTaskNow').press('Enter')
  await press('Escape')
  const done=await capture(mode+'-done')
  assert.deepEqual(done.progress,{pause:true,chart:true,orders:true})
  assert.ok(!done.visible)
}
// A real crew acknowledgement must defer the lesson until the caption clears.
async function captionPriority(){
  await press('Escape')
  await p.click('#panel [data-act=settings]')
  await p.click('[data-section=accessibility]')
  await p.check('#captions')
  await p.click('[data-section=help]')
  await p.click('#replayTips')
  await press('Escape')
  await press('Escape')
  const map=p.locator('#map')
  const {width,height}=await map.boundingBox()
  await map.click({position:{x:width*.72,y:height*.68}})
  await p.click('#panel [data-act=confirmHeading]')
  await p.click('[data-act=pause]:visible')
  const during=await capture('caption')
  assert.ok(!during.visible&&!during.game.paused&&!during.progress.pause)
  assert.equal(during.caption,'Crew · Order acknowledged')
  await p.waitForSelector('#quickHint:visible')
  const after=await capture('caption-clear')
  assert.equal(after.message,'')
  assert.equal(after.caption,'')
  assert.equal(after.tip,'Space to pause')
  assert.deepEqual(after.game.orders,during.game.orders)
}
async function lessons(){
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.mouse.move(1,1)
  const first=await start('first')
  check(/Space/i.test(first.tip),'No Space hint on Quick entry')
  await press('Space')
  const paused=await capture('paused')
  assert.ok(paused.game.paused&&paused.game.exterior)
  check(/\bV\b/i.test(paused.tip)&&/chart/i.test(paused.tip),'No V hint after pausing')
  await press('v')
  await p.waitForSelector('#game:not(.exterior) #map:visible')
  const chart=await capture('chart')
  assert.deepEqual(chart.game,{...paused.game,exterior:false})
  check(/orders/i.test(chart.tip),'No Orders hint on chart')
  if(!baseline){
    const task=await p.innerText('#patrolTaskNow strong')
    assert.ok(chart.tip.includes(task))
    await p.focus('[data-act=rate]:visible')
    await press('Tab')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'map')
    const focused=await capture('map-focus')
    assert.match(focused.tip,/Enter.*Chart names/)
    await press('Tab')
    const next=await capture('after-map')
    assert.ok(next.focus==='dismissTips'&&next.ring&&next.dismiss)
    assert.equal(next.tip,chart.tip)
    await press('Shift+Tab')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'map')
    await press('Enter')
    await p.waitForSelector('#patrolDesk[data-page=Names]:visible')
    await press('Escape')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'map')
    assert.deepEqual((await capture('names-closed')).progress,chart.progress)
  }
  await p.click('#patrolTaskNow')
  const orders=await capture('orders')
  assert.equal(orders.desk,'Orders')
  assert.deepEqual(orders.game,chart.game)
  assert.ok(!orders.visible)
  await press('Escape')
  const closed=await capture('closed')
  assert.equal(closed.focus,'patrolTaskNow')
  assert.ok(!closed.visible)
  await reload()
  const retired=await start('retired')
  assert.ok(!retired.visible)
  await reload()
  await p.locator('#home [data-act=settings]').press('Enter')
  await p.locator('[data-section=help]').press('Enter')
  const help=await capture('help')
  check(help.replay,'No replay button in Help')
  if(!baseline){
    await p.locator('#replayTips').press('Enter')
    const replay=await capture('replay')
    const progress=(pause,chart,orders)=>({pause,chart,orders})
    assert.deepEqual(paused.progress,progress(true,false,false))
    assert.deepEqual(chart.progress,progress(true,true,false))
    assert.deepEqual(orders.progress,progress(true,true,true))
    assert.deepEqual(retired.progress,orders.progress)
    assert.deepEqual(replay.progress,progress(false,false,false))
    await press('Escape')
    await p.waitForSelector('#panel',{state:'hidden'})
    const again=await start('again')
    assert.equal(again.tip,first.tip)
    for(let i=0;i<30&&!await p.evaluate(()=>document.activeElement.id==='dismissTips');i++)await press('Tab')
    const focus=await capture('dismiss-focus')
    assert.ok(focus.focus==='dismissTips'&&focus.ring&&focus.dismiss)
    await press('Enter')
    const hidden=await capture('dismissed')
    assert.ok(!hidden.visible&&!hidden.game.paused)
    assert.equal(hidden.focus,'pause')
    assert.deepEqual(hidden.progress,orders.progress)
    assert.deepEqual(hidden.game.orders,again.game.orders)
    await reload()
    const final=await start('dismissed-reload')
    assert.ok(!final.visible)
    assert.deepEqual(final.progress,hidden.progress)
    await press('Space')
    assert.ok(!(await capture('dismissed-pause')).visible)
    await press('v')
    await p.locator('#patrolTaskNow').press('Enter')
    await press('Escape')
    for(const mode of ['keyboard','pointer','remapped'])await replayPaused(mode)
  }
}
try{
  await p.goto(url)
  if(captionRun){
    await start('first')
    await press('Space')
    await press('v')
    await captionPriority()
  }else await lessons()
  assert.deepEqual(report.errors,[])
  assert.deepEqual(report.writes,[])
  report.passed=report.losses.length===0
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
