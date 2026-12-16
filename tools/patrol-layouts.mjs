// OUT=results/patrol-layouts node tools/patrol-layouts.mjs
// WIDTH=1152 HEIGHT=720 SCALE=120 OUT=/tmp/layout-large node tools/patrol-layouts.mjs
// RECOVERY=1 checks the backup and Resume tab instead of the full view route.
// Optional CASE=busy and LAYOUT=strip narrow a rerun. No preference injection.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const out=process.env.OUT||'results/patrol-layouts'
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const scale=Number(process.env.SCALE||100)
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
// Same opening and adjacent deadline checkpoints as resume-route and tab-deadline.
const cases=[
  ['quiet','00:00','120:00',9,0,'[99,7,0,[[0,"ocean204-2",0,"manual"]],847703655]'],
  ['busy','21:59','98:01',0,12,'[99,7,1319,[[0,"ocean204-2",0,"manual"],[0,"speed",0],[1319,"survey","Visual"]],748680654]'],
  ['free','22:00','98:00',0,11,'[99,7,1320,[[0,"ocean204-2",0,"manual"],[0,"speed",0],[1319,"survey","Visual"]],807670786]']
].filter(([name])=>!process.env.CASE||process.env.CASE===name)
const layouts=['standard','strip','side'].filter(name=>!process.env.LAYOUT||process.env.LAYOUT===name)
assert.ok(layouts.length&&cases.length,'Unknown LAYOUT or CASE')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const recovery=process.env.RECOVERY==='1'
const report={viewport,scale,recovery,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}

async function replay(layout,[name,clock,left,speed,seconds,journal]){
  const id=layout+'-'+name
  const run={layout,name,clock,stages:{}}
  report.runs.push(run)
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:recovery?[{name:key,value:'damaged'},{name:key+'.backup',value:journal}]:[{name:key,value:journal}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(id+' '+e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const press=k=>p.keyboard.press(k)
  const act=a=>p.locator('[data-act='+a+']:visible')
  const brief=p.locator('button#patrolOrders:visible, #patrolOrders button:visible')
  const chart=()=>p.waitForSelector('#game:not(.folded):not(.exterior) #map:visible')
  const close=async()=>{
    await press('Escape')
    await p.waitForSelector('#panel[open]',{state:'hidden'})
  }
  async function capture(stage,modal=false,orderedSpeed=speed){
    await p.mouse.move(1,1)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const state=await p.evaluate(()=>{
      const q=sel=>document.querySelector(sel),focus=document.activeElement
      const el=q('#patrolOrders'),box=el?.getBoundingClientRect()
      const visible=el&&box.width>0&&box.height>0&&el.checkVisibility({visibilityProperty:true,opacityProperty:true})
      const surface=q('#game.exterior')?q('#sea'):q('#map')
      return {
        clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
        rate:q('[data-rate].active')?.dataset.rate,
        helm:['heading','speed','depth'].map(id=>Number(q('#'+id).value)),
        focus:focus.dataset.act||focus.id||focus.tagName,focusRing:focus.matches(':focus-visible'),
        bottom:q('#game').getBoundingClientRect().bottom,
        surface:[surface.clientWidth,surface.clientHeight],classes:q('#game').className,
        orders:visible?el.innerText.replace(/\s+/g,' ').trim():null,
        bounds:visible?[box.left,box.top,box.right,box.bottom]:null,
        fits:visible&&box.left>=0&&box.top>=0&&box.right<=innerWidth&&box.bottom<=innerHeight&&
          el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1,
        dialog:q('#panel[open] h2')?.innerText
      }
    })
    run.stages[stage]=state
    const tag=id+'-'+stage
    await p.screenshot({path:out+'/'+tag+'.jpg',quality:88})
    assert.equal(state.clock.split(' ')[0],clock,tag)
    assert.ok(state.paused,tag)
    assert.equal(state.rate,'1',tag)
    assert.deepEqual(state.helm,[36,orderedSpeed,38],tag)
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),recovery?key+'.backup':key),journal,tag)
    if(recovery)assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),'damaged')
    assert.ok(Math.abs(state.bottom-viewport.height)<1,tag+' game height')
    if(modal)return
    assert.ok(!state.dialog,tag)
    if(layout==='standard'){
      assert.equal(state.orders,null,tag)
      return
    }
    assert.ok(state.fits,tag+' '+JSON.stringify(state))
    const text=state.orders
    assert.match(text,/Paused/i,tag)
    assert.ok(text.toLowerCase().includes(left+' left'),tag+' '+text)
    assert.match(text,name==='free'?/Free patrol/i:/Assignment due 22:00/i,tag)
    if(name==='free')assert.doesNotMatch(text,/Assignment due/i,tag)
    if(name==='busy')assert.match(text,/22:00 · in 1s/)
    if(seconds)assert.ok(text.toLowerCase().includes('report in '+seconds+'s'),tag+' '+text)
    else assert.doesNotMatch(text,/Report in \d/i,tag)
    await brief.click({trial:true,timeout:4000})
  }
  await p.goto(url)
  await act('settings').click()
  await p.selectOption('#scale',String(scale))
  await p.selectOption('#patrolLayout',layout)
  assert.equal(await p.inputValue('#patrolLayout'),layout)
  assert.equal(await p.inputValue('#scale'),String(scale))
  await close()
  await act('continueBattle').click()
  await chart()
  await p.waitForSelector('[data-act=pause].active')
  if(recovery){
    await capture('backup')
    await p.locator('#speed').press('ArrowRight')
    await p.reload()
    if(await p.isVisible('#chooseSave'))await p.click('#chooseSave')
    await act('resumeTab').click()
    await chart()
    await capture('tab',false,speed+1)
    assert.equal(run.stages.tab.orders,run.stages.backup.orders)
    await p.close()
    return
  }
  await capture('chart')
  if(layout!=='standard'){
    await brief.click()
    await p.waitForSelector('#panel.battleBrief[open]')
    await capture('brief',true)
    await close()
  }
  await press('o')
  await p.waitForSelector('#game.folded #map:visible')
  await capture('folded')
  await press('o')
  await chart()
  await press('v')
  await p.waitForSelector('#game.exterior #sea:visible')
  if(viewport.width>=1152&&viewport.height>=680)assert.ok(await p.isVisible('#game.bridge'),id)
  await capture('exterior')
  if(layout!=='standard'&&await p.isVisible('#seaTab')){
    await p.click('#seaTab')
    assert.ok(await p.isVisible('#conditions'))
    await brief.click({trial:true})
    await p.click('#seaTab')
    assert.ok(!await p.isVisible('#conditions'))
  }
  await press('k')
  await p.waitForSelector('#watchHistory:visible')
  assert.equal(await p.inputValue('#logClock'),String(JSON.parse(journal)[2]))
  await capture('watch',true)
  assert.equal(run.stages.watch.focus,'logClock')
  await close()
  await p.waitForSelector('#game.exterior #sea:visible')
  await press('v')
  await chart()
  await capture('back')
  assert.deepEqual(run.stages.back.surface,run.stages.chart.surface,id)
  assert.equal(run.stages.back.orders,run.stages.chart.orders,id)
  if(layout==='side'&&name==='busy'){
    await act('pause').click()
    await p.waitForFunction(()=>document.querySelector('#clock').innerText.startsWith('22:0'))
    assert.match(await p.innerText('#patrolOrders'),/Free patrol/)
    assert.match(await p.innerText('#patrolOrders'),/Running · 1×/)
    await act('pause').click()
    const held=await p.innerText('#clock')
    for(const next of ['strip','side','standard']){
      await press('Escape')
      await act('settings').click()
      await p.selectOption('#patrolLayout',next)
      await close()
      await chart()
      assert.equal(await p.isVisible('#patrolBand > #patrolOrders'),next==='strip')
      assert.equal(await p.isVisible('#game #patrolOrders'),next==='side')
      await p.click('#openReports')
      await p.waitForSelector('#reportDesk:visible')
      await close()
      assert.equal(await p.innerText('#clock'),held)
    }
    run.switchAt=held
  }
  console.log(id,run.stages.chart.surface,run.stages.exterior.orders)
  await p.close()
}
try{
  for(const fixture of cases)for(const layout of layouts)await replay(layout,fixture)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
