// BUILD=dist/Abyss.html OUT=results/watch-held-clock node tools/watch-held-clock.mjs
// --baseline records conflicting background controls without relaxing clock or exit checks.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/watch-held-clock',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1',bergen='[95,28,532,[[0,"ocean199-2",0,"manual"]],63935589]'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,bergen,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],losses:[],passed:false}

function read(){
  const q=s=>document.querySelector(s)
  const visible=el=>el?.checkVisibility({visibilityProperty:true,opacityProperty:true})
  const text=el=>visible(el)?el.innerText:''
  const pause=q('[data-act=pause]'),back=q('#panel[open] [data-act=close]')
  const rect=back?.getBoundingClientRect()
  return {ms:Date.now(),clock:text(q('#clock')),heldLabel:text(q('#watchHold')),rate:text(q('[data-act=rate]')),seeking:q('[data-act=nextEvent]').classList.contains('active'),
    pauseVisible:visible(pause),pause:visible(pause)?text(pause)||getComputedStyle(pause,'::after').content.replaceAll('"',''):'',
    paused:pause.classList.contains('active'),tip:text(q('#quickHint')),hint:text(q('#hintText')),
    back:text(back),reachable:!!rect&&back.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)),
    focus:document.activeElement.id,orders:['heading','speed','depth'].map(k=>q('#'+k).value)}
}

async function check(id){
  const quick=id==='quick',paused=id==='paused',seek=id==='next',rate=quick||paused?1:32
  const viewport=quick?{width:1440,height:900}:{width:1920,height:1080},scale=quick?100:120
  const run={id,viewport,scale}
  report.runs.push(run)
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:quick?[]:[
    {origin:new URL(url).origin,localStorage:[{name:key,value:bergen},{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01'),press=k=>p.keyboard.press(k),tick=ms=>p.clock.fastForward(ms)
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  if(quick){
    await p.locator('#newPatrol').press('Enter')
    await p.locator('#home [data-act=ocean]').press('Enter')
    await p.waitForSelector('#game.exterior #sea:visible')
    await tick(100)
    await tick(1000)
  }else{
    await p.locator('[data-act=continueBattle]').press('Enter')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await tick(100)
    if(seek)await press('n')
    else if(!paused){
      for(let i=0;i<5;i++)await press('t')
      await press('Space')
    }
  }
  async function capture(stage){
    const state=run[stage]=await p.evaluate(read)
    console.log(id,stage,state.clock,state.pause,state.rate,state.tip,state.back)
    if(['before','opened','held','after'].includes(stage))await p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:88})
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),quick?null:bergen)
    assert.deepEqual(state.orders,run.before.orders)
    return state
  }
  const before=await capture('before')
  if(quick)assert.match(before.tip,/Space to pause/)
  else assert.equal(before.clock,'08:52')
  const mode=paused?'Stay paused':seek?'Resume to next event':'Resume at '+rate+'×'
  await press('k')
  await p.waitForSelector('#watchHistory')
  const opened=await capture('opened')
  await tick(1000)
  // Move Watch off the warning and first-use tip before the second capture.
  await p.locator('[data-log-edge]').press('Enter')
  const middle=await capture('middle')
  await tick(1000)
  const held=await capture('held')
  assert.equal(held.ms-opened.ms,2000)
  assert.equal(opened.focus,'logClock')
  const samples=[opened,middle,held]
  for(const s of samples){
    assert.equal(s.clock,before.clock)
    assert.equal(s.back,(baseline?'Back to '+before.clock:'Close Watch')+' · '+mode)
    if(!quick)assert.match(s.hint,/Water 19% rising/)
    assert.ok(s.reachable)
  }
  for(const [field,conflict] of [
    ['rate',s=>s.rate],['heldLabel',s=>s.heldLabel!=='Paused'],['pause',s=>s.pauseVisible],['tip',s=>s.tip],['hint',s=>s.hint.includes('N to stop')]
  ]){
    const bad=samples.find(conflict)
    if(bad)report.losses.push({id,field,value:bad[field]})
  }
  await p.locator('#panel [data-act=close]').press('Enter')
  await p.waitForSelector('#panel',{state:'hidden'})
  const returned=await capture('returned')
  assert.equal(returned.clock,before.clock)
  // One second at 1× or a quarter second at 32×, before any automatic stop.
  await tick(rate===32?250:1000)
  const after=await capture('after')
  for(const s of [before,returned,after]){
    assert.equal(s.heldLabel,'')
    assert.equal(s.rate,rate+'×')
    assert.equal(s.seeking,seek)
    if(seek)assert.match(s.hint,/N to stop/)
    assert.equal(s.paused,paused)
    assert.equal(s.pause,paused?'Paused':'Running')
    assert.equal(s.tip,before.tip)
    assert.equal(s.back,'')
  }
  const seconds=t=>Number(t.split(':')[0])*60+Number(t.split(':')[1])
  assert.equal(seconds(after.clock)-seconds(before.clock),paused?0:rate===32?8:1)
  await p.close()
}
try{
  for(const id of ['paused','32x','next','quick'])await check(id)
  assert.deepEqual(report.errors,[])
  console.log(report.losses)
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=!report.losses.length
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
