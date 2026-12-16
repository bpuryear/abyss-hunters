// BUILD=/tmp/coastal-before.html OUT=/tmp/crew-before node tools/crew-drill.mjs --baseline
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/crew-drill'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[]}

async function drill(width,height,scale){
  const viewport={width,height},run={viewport,scale,stages:{}}
  report.runs.push(run)
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  const press=async key=>{await p.keyboard.press(key);await tick(80)}
  const save=()=>p.evaluate(k=>localStorage.getItem(k),key)
  async function click(selector){
    const loc=p.locator(selector+':visible')
    await loc.evaluate(el=>el.scrollIntoView({block:'nearest'}))
    await tick(80)
    const {x,y}=await loc.evaluate(el=>{
      const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
      if(el.disabled||!el.contains(document.elementFromPoint(x,y)))throw Error('Covered or disabled '+el.innerText)
      return {x,y}
    })
    await p.mouse.click(x,y)
    await p.mouse.move(1,1)
    await tick(80)
  }
  const act=id=>click('[data-act='+id+']')
  async function shot(stage){
    const state=run.stages[stage]=await p.evaluate(()=>{
      const q=sel=>document.querySelector(sel)
      return {time:q('#clock').innerText.slice(0,5),shell:q('#game').classList.contains('patrolShell'),
        paused:!!q('[data-act=pause].active'),live:q('#damageSheet')?.dataset.live,
        active:q('[data-support][aria-pressed=true]')?.dataset.support,
        panel:q('#panel[open]')?.innerText,desk:q('#patrolDesk:not([hidden])')?.innerText,
        status:q('#supportTitle').textContent,crew:q('#supportStatus').textContent,
        focus:document.activeElement.id||document.activeElement.dataset.act}
    })
    await p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:80})
    console.log(width,stage,state.time,state.status,state.crew)
    return state
  }
  if(baseline&&!await p.isVisible('#training'))await click('#newPatrol')
  await click('#training')
  await act('crewDrill')
  await p.waitForSelector('#damageSheet[data-deck=support][data-ready=true]')
  assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
  const initial=await shot('initial')
  assert.equal(initial.active,'0')
  assert.equal(initial.time,'03:03')
  assert.equal(initial.live,'false')
  assert.match(initial.panel,/Workshop/i)
  await click('[data-support="2"]')
  assert.equal(await p.getAttribute('[data-support="2"]','aria-pressed'),'true')
  await act('sheetClock')
  assert.equal(await p.getAttribute('#damageSheet','data-live'),'true')
  for(let i=0;i<16;i++)await tick(1000)
  if(await p.getAttribute('#damageSheet','data-live')==='true')await act('sheetClock')
  const support=await shot('stores')
  assert.equal(support.time,'03:19')
  assert.equal(support.active,'2')
  assert.equal(support.live,'false')
  assert.match(support.panel,/1\s*s short/i)
  await press('Escape')
  async function chart(stage){
    await tick(1500)
    const state=await shot(stage)
    assert.ok(await p.isVisible('#map'))
    assert.ok(state.paused)
    assert.equal(state.time,'03:19')
    assert.equal(state.shell,!baseline)
    if(!baseline){
      assert.ok(await p.isVisible('#nextChange'))
      state.next=await p.innerText('#nextChange')
      state.warning=await p.innerText('#hintText')
      assert.match(state.warning,/Water 25% rising · Breach fatal/)
      assert.match(state.next,/Stores in 14\s*s/)
    }
    assert.match(state.status,/Stores/)
    assert.match(state.crew,/14s left.*Crew 41s/)
  }
  await chart('chart')
  assert.equal(await save(),null)
  await press('Escape')
  await act('saveLoad')
  await act('saveBattle')
  await p.getByText('Battle saved',{exact:true}).waitFor()
  run.raw=await save()
  const replay=decodeBattle(run.raw)
  assert.deepEqual(replay.inputs,[[0,'plan',0],[179,'support',0],[183,'support',2]])
  assert.equal(replay.state.time,199)
  assert.deepEqual(replay.state.battle.support,{active:2,left:41,progress:[3,0,16]})
  await p.reload()
  await tick(100)
  if(await p.isVisible('#chooseSave'))await click('#chooseSave')
  await act('continueBattle')
  await chart('restored')
  if(baseline)await press('Shift+d')
  else{
    await click('#stationsToggle')
    const stations=await shot('stations')
    stations.damage=await p.innerText('#deskBody [data-act=damage]')
    stations.support=await p.innerText('#deskBody [data-act=supportDeck]')
    assert.match(stations.damage,/Damage \[D\]\nMain · Ready/)
    assert.match(stations.support,/Support · Stores\n14s left · Crew 41s/)
    assert.match(stations.desk,/14s left.*Crew 41s/)
    await act('supportDeck')
  }
  const restored=await shot('restored-support')
  assert.equal(restored.live,'false')
  assert.equal(restored.active,'2')
  assert.equal(restored.panel,support.panel)
  assert.equal(await save(),run.raw)
  await p.close()
}
try{
  await drill(960,600,120)
  await drill(1280,720,100)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
