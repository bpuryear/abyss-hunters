// BUILD=/tmp/dispatch-three.html OUT=/tmp/crew-jump-old node tools/crew-expiry-reload.mjs --baseline
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/crew-expiry-reload'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const key='abyss.single.1',receipt='Drive patch window closed'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),
  viewport:{width:960,height:600},scale:120,errors:[]}
try{
  const p=await browser.newPage({viewport:report.viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale:report.scale})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  const press=k=>p.keyboard.press(k),tick=ms=>p.clock.fastForward(ms)
  const act=id=>p.locator('[data-act='+id+']:visible').press('Enter')
  const shot=name=>p.screenshot({path:out+'/'+name+'.jpg',quality:82})
  const slots=()=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'.backup')],key)
  async function sample(stage,time,paused){
    const state=report[stage]=await p.evaluate(()=>{
      const q=sel=>document.querySelector(sel)
      return {time:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
        rate:q('[data-act=rate]').innerText,orders:['heading','speed','depth'].map(id=>+q('#'+id).value),
        task:q('#crewTask').checkVisibility()?q('#crewTask').innerText:'',
        buttons:[...q('#crewCall').querySelectorAll('button')].filter(b=>b.checkVisibility()).map(b=>b.dataset.act)}
    })
    await shot(stage)
    console.log(stage,state)
    assert.equal(state.time,time)
    assert.equal(state.paused,paused)
    assert.deepEqual(state.orders,[36,9,38])
    if(time==='03:22')assert.deepEqual(state.buttons,[])
    return state
  }
  await p.goto(url)
  if(baseline&&!await p.isVisible('#training'))await p.locator('#newPatrol').press('Enter')
  for(const sel of ['#training','[data-act=crewDrill]'])await p.locator(sel+':visible').press('Enter')
  await p.waitForSelector('#damageSheet[data-deck=support][data-ready=true]')
  await press('Escape')
  await p.clock.pauseAt(new Date(+start+60000))
  assert.equal(await p.innerText('#clock'),'03:03')
  await press('Space')
  for(let i=0;i<11;i++)await tick(1000)
  for(let i=0;i<5;i++)await press('t')
  const last=await sample('last','03:14',false)
  assert.deepEqual(last.buttons,['patch','declinePatch'])
  assert.match(last.rate,/32/)
  // Exactly one animation frame crosses the entire six-second receipt window.
  await tick(250)
  await sample('jump','03:22',false)
  await press('Space')
  await sample('paused','03:22',true)
  assert.deepEqual(await slots(),[null,null])
  await press('Escape')
  await act('saveLoad')
  await act('saveBattle')
  await p.getByText('Battle saved',{exact:true}).waitFor()
  const [raw,backup]=await slots()
  report.raw=raw
  assert.equal(backup,null)
  assert.deepEqual(JSON.parse(raw).slice(0,4),[1,1,202,[[0,'plan',0],[179,'support',0]]])
  await p.reload()
  await tick(100)
  if(await p.isVisible('#chooseSave'))await p.locator('#chooseSave').press('Enter')
  await act('continueBattle')
  await p.waitForSelector('#game.patrolShell #map:visible')
  assert.equal((await sample('restored','03:22',true)).task,'')
  assert.deepEqual(await slots(),[raw,null])
  await press('k')
  await press('/')
  await p.keyboard.type('patch window closed')
  report.rows=await p.locator('#allLog [data-time]:visible').evaluateAll(rows=>
    rows.map(row=>({time:+row.dataset.time,text:row.innerText})))
  await shot('watch')
  assert.deepEqual(report.rows,[195,111].map(time=>({time,text:receipt})))
  await press('Enter')
  assert.equal(await p.inputValue('#logClock'),'195')
  assert.equal(await p.innerText('#watchReading output b'),'Review 03:15')
  await shot('review')
  await press('Escape')
  if(await p.isVisible('#panel[open]'))await press('Escape')
  await tick(1000)
  assert.ok(!await p.isVisible('#panel[open]'))
  assert.equal((await sample('back','03:22',true)).task,'')
  assert.deepEqual(await slots(),[raw,null])
  assert.deepEqual(report.errors,[])
  report.missed=report.jump.task!==receipt
  if(!baseline)assert.equal(report.missed,false)
  report.passed=!report.missed
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
