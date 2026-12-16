// BUILD=/tmp/hints-before.html OUT=/tmp/hints-old node tools/quick-hints.mjs --baseline
// OUT=results/quick-hints node tools/quick-hints.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/quick-hints'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Fresh Quick launch, first-use sequence and reload. Monitor checkpoint writes including during navigation.',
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
    return {focus:f.id||f.dataset.act||f.tagName,ring:f.matches(':focus-visible'),tip,dismiss:hit(dismiss),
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
try{
  await p.goto(url)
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
  }
  assert.deepEqual(report.errors,[])
  assert.deepEqual(report.writes,[])
  report.passed=report.losses.length===0
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
