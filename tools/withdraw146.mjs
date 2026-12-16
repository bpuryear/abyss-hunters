// BUILD=/tmp/convoy-before.html OUT=/tmp/withdraw-old node tools/withdraw146.mjs --baseline
// OUT=results/withdraw146 node tools/withdraw146.mjs
// BASELINE=1 retains the 0.145 comparison from before withdrawal was available.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {encodeBattle} from '../single-check.js'
import {step} from '../sim.js'
import {startEncounter} from '../planner.js'

const legacy=process.env.BASELINE==='1',baseline=legacy||process.argv.includes('--baseline')
const body=await readFile(process.env.BUILD||(legacy?'../Abyss-0.145.0.html':'dist/Abyss.html'))
const out=process.env.OUT||'results/withdraw146'
await mkdir(out,{recursive:true})
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const log={baseline,viewport,scale:Number(process.env.SCALE||100),sha256:createHash('sha256').update(body).digest('hex'),
  browser:b.version(),steps:[],retries:[],briefings:[],errors:[]}
try{
  const initial=startEncounter(8,false,0,true,'kelda145','auto')
  while(initial.time<480&&!initial.result)step(initial)
  assert.equal(initial.time,480)
  log.save=encodeBattle(initial,[[0,'kelda145',0,'auto']])
  const url='http://localhost/play',key='abyss.single.1'
  const p=await b.newPage({viewport,storageState:{cookies:[],origins:[{origin:new URL(url).origin,
    localStorage:[{name:key,value:log.save},{name:'options',value:JSON.stringify({assist:false,scale:log.scale})}]
  }]}})
  p.on('pageerror',e=>log.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  const press=async k=>{await p.keyboard.press(k);await tick(125)}
  const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
  const before=await storage()
  assert.equal(before[key],log.save)
  if(!legacy)assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*log.scale/100)
  async function click(selector){
    const el=p.locator(selector+':visible')
    await el.evaluate(node=>node.scrollIntoView({block:'nearest'}))
    await tick(100)
    const r=await el.boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=viewport.width+1&&r.y+r.height<=viewport.height+1,selector)
    const x=r.x+r.width/2,y=r.y+r.height/2
    assert.ok(await el.evaluate((node,{x,y})=>node.contains(document.elementFromPoint(x,y)),{x,y}),selector)
    await p.mouse.click(x,y)
    await p.mouse.move(2,2)
    await tick(125)
  }
  async function shot(name){
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.screenshot({path:out+'/'+name+'.jpg',quality:85})
    log.steps.push(name)
    assert.deepEqual(await storage(),before,name+' changed stored progress')
  }
  const act=id=>click('#panel [data-act='+id+']')
  const panel=()=>p.innerText('#panel')
  const desk=async()=>{if(await p.isVisible('#patrolDesk'))await press('Escape')}
  async function brief(){
    if(baseline)await click('.stations [data-act=brief]')
    else{
      assert.ok(await p.isVisible('#game.patrolShell'))
      await click('#patrolTaskNow')
      assert.ok(await p.isVisible('#patrolDesk[data-page=Orders]'))
      await click('#patrolDesk [data-act=brief]')
    }
    assert.ok(await p.isVisible('#panel.battleBrief'))
    const layout=await p.locator('#panel').evaluate(panel=>{
      const body=panel.querySelector('.briefBody')||panel
      const clipped=[...panel.querySelectorAll('h2,button,summary')].filter(el=>el.checkVisibility()).filter(el=>{
        const r=el.getBoundingClientRect()
        return [r.left+3,r.right-3].some(x=>[r.top+3,r.bottom-3].some(y=>!el.contains(document.elementFromPoint(x,y))))
      }).map(el=>el.dataset.act||el.innerText)
      return {clipped,scroll:body.scrollHeight-body.clientHeight,overflow:Math.max(body.scrollWidth-body.clientWidth,panel.scrollWidth-panel.clientWidth)}
    })
    log.briefings.push(layout)
    if(!baseline){
      assert.equal(layout.overflow,0)
      for(const id of ['close','askWithdraw'])assert.ok(!layout.clipped.includes(id),id)
    }
  }
  async function closeBrief(){
    await act('close')
    await desk()
  }
  async function finish(name){
    assert.ok(await p.isVisible('[data-act=pause].active'))
    if(legacy)await click('[data-rate="32"]')
    else for(let i=0;i<5;i++)await press('t')
    await press('Space')
    for(let i=0;i<25&&!await p.isVisible('#panel[open] #reason');i++)await tick(1000)
    assert.ok(await p.isVisible('#panel[open] #reason'))
    log.steps.push(await p.innerText('#reason'))
    if(!legacy){
      assert.ok(await p.isVisible('#singleReview:not([open]) > summary'))
      assert.ok(!await p.isVisible('#reviewTime'))
    }
    await shot(name)
  }
  async function retry(after){
    await click('#singleReview > summary')
    assert.ok(await p.isVisible('#reviewTime'))
    const row=p.locator('#reviewLog button').filter({hasText:'Kelda assignment abandoned'})
    await row.press('Enter')
    await tick(125)
    assert.equal(await p.innerText('#retryMoment'),'Retry before orders')
    if(after)await p.locator('#reviewTime').press('ArrowRight')
    const moment=after?'08:01':'08:00'
    assert.equal(await p.getAttribute('#reviewTime','aria-valuetext'),moment)
    const label=await p.innerText('#retryMoment')
    if(after)assert.equal(label,'Retry from 08:01')
    await shot(after?'selected-after':'selected-before')
    await click('#retryMoment')
    assert.ok(await p.isVisible('[data-act=pause].active'))
    assert.ok((await p.innerText('#clock')).startsWith(moment))
    assert.ok(await p.isVisible('#game:not(.exterior) #map'))
    await brief()
    if(after){
      assert.match(await panel(),/Kelda assignment abandoned/)
      assert.ok(!await p.isVisible('#panel [data-act=askWithdraw]'))
    }else{
      assert.match(await panel(),/Withdraw from Kelda/)
      assert.ok(await p.isVisible('#panel [data-act=askWithdraw]'))
    }
    log.retries.push({moment,label,clock:await p.innerText('#clock'),withdrawAvailable:await p.isVisible('#panel [data-act=askWithdraw]')})
    await shot(after?'retry-after':'retry-before')
    await closeBrief()
  }
  await click('#home [data-act=continueBattle]')
  await brief()
  await shot('brief')
  if(!legacy){
    await act('askWithdraw')
    await shot('confirm')
    assert.equal(await p.evaluate(()=>document.activeElement.innerText),'Keep assignment')
    await act('close')
    if(await p.isVisible('#panel.battleBrief'))await closeBrief()
    else await desk()
    await press('Escape')
    await act('quit')
    await act('askWithdraw')
    await act('confirmWithdraw')
    await shot('active')
    await finish('returned')
    assert.match(await panel(),/Sable returned via East exit at 10:56/)
    assert.match(await panel(),/Abandoned · 08:00/)
    await retry(true)
    await finish('returned-again')
    assert.match(await panel(),/Sable returned via East exit at 10:56/)
    await retry(false)
  }else await closeBrief()
  await finish('lost')
  assert.match(await panel(),/Sable lost/i)
  assert.deepEqual(await storage(),before)
  log.storageUnchanged=true
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  console.log(log)
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
  await b.close()
}
