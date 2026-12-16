// BUILD=/tmp/pre-patrol-dom.html OUT=/tmp/dom-before node tools/patrol-dom.mjs --baseline
// OUT=results/patrol-dom node tools/patrol-dom.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const out=process.env.OUT||'results/patrol-dom',baseline=process.argv.includes('--baseline')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const {saved}=JSON.parse(await readFile('docs/evidence/core203/play/report.json','utf8')).runs[1]
const url='http://localhost/play',key='abyss.single.1',viewport={width:1280,height:720}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:key,value:saved},
      {name:'options',value:JSON.stringify({fullExterior:true,patrolLayout:'side',muted:true,scale:100})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto(url)
  const prefs=report.prefs=await p.evaluate(()=>JSON.parse(localStorage.getItem('options')))
  assert.equal(prefs.muted,true)
  assert.equal(prefs.scale,100)
  if(!baseline)for(const key of ['patrolLayout','fullExterior'])assert.ok(!(key in prefs))
  await p.click('[data-act=continueBattle]')
  await p.waitForSelector('#game.patrolShell #map:visible')
  await p.mouse.move(1,1)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.evaluate(()=>{
    const keys=['#battle','#wakeRun','#cutaway','#faults','[data-act=log]','#repairEffect','#detailOrder','#repairOutlook']
    const nodes=keys.map(k=>document.querySelector(k)),moves=[]
    const writes=[]
    const observer=new MutationObserver(records=>{
      for(const record of records)writes.push(record.target.id||record.target.tagName)
    })
    for(const box of document.querySelectorAll('#objective,#liveLeg p,#dispatch span')){
      observer.observe(box,{childList:true,subtree:true,characterData:true})
    }
    // Count removals even if the same node is appended back to the same parent.
    new MutationObserver(records=>{
      for(const r of records)for(const node of r.removedNodes){
        const i=nodes.indexOf(node)
        if(i!==-1)moves.push(keys[i])
      }
    }).observe(document.body,{childList:true,subtree:true})
    window.readPatrol=()=>{
      const q=k=>document.querySelector(k)
      return {moves:moves.splice(0),writes:writes.splice(0),changed:keys.filter((k,i)=>!nodes[i]||q(k)!==nodes[i]),
        legacy:['#patrolBand','#patrolOrders','#orderRoll'].filter(k=>q(k)),
        parents:nodes.map(el=>el?.parentElement.id||el?.parentElement.className),
        hold:q('[data-act=holdView]').getAttribute('aria-pressed'),
        controls:{clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
          rate:q('[data-rate].active').dataset.rate,orders:['heading','speed','depth'].map(k=>q('#'+k).value)}}
    }
  })
  async function step(name,press,selector){
    if(press)await p.keyboard.press(press)
    if(selector)await p.waitForSelector(selector)
    const state=await p.evaluate(()=>window.readPatrol())
    report.steps.push({name,...state})
    await p.screenshot({path:out+'/'+name+'.jpg',quality:86})
    assert.match(state.controls.clock,/^06:55/)
    assert.ok(state.controls.paused&&state.controls.rate==='1')
    assert.deepEqual(state.controls,report.steps[0].controls,name)
    assert.deepEqual(state.changed,[],name)
    console.log(name,state.moves)
    return state
  }
  const sea='#game.exterior #sea:visible',chart='#game:not(.exterior) #map:visible'
  await step('before')
  await step('exterior','v',sea)
  await step('watch','k','#watchHistory:visible')
  assert.equal(await p.inputValue('#logClock'),'415')
  await step('closed','Escape',sea)
  assert.ok(!await p.isVisible('#panel[open]'))
  assert.equal((await step('held','Shift+g')).hold,'true')
  await step('after','v',chart)
  assert.equal((await step('returned','v',sea)).hold,'true')
  assert.equal((await step('released','Shift+g')).hold,'false')
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),saved)
  assert.deepEqual(report.errors,[])
  if(!baseline)for(const state of report.steps){
    assert.deepEqual(state.legacy,[],state.name)
    assert.deepEqual(state.moves,[],state.name)
    assert.deepEqual(state.writes,[],state.name)
    assert.deepEqual(state.parents,report.steps[0].parents,state.name)
  }
  if(!baseline){
    await p.keyboard.press('Shift+g')
    report.widths=[]
    for(const width of [1100,960,959,900,899,800,799,768,760,759,800,899,900,960,1100]){
      await p.setViewportSize({width,height:720})
      await p.waitForSelector(width>=760?'#game.patrolShell':'#game:not(.patrolShell)')
      const state=await p.evaluate(()=>window.readPatrol())
      assert.equal(state.hold,'true')
      assert.deepEqual(state.controls,{...report.steps[0].controls,clock:width<760?"06:55 / 22:00":"06:55"})
      report.widths.push({width,hold:state.hold,controls:state.controls})
    }
    await p.keyboard.press('Shift+g')
    await p.keyboard.press('v')
    await p.waitForSelector(chart)
    await p.setViewportSize({width:759,height:720})
    await p.waitForSelector('#history [data-stamp]:visible')
    await p.click('[data-act=inspectHullDamage]')
    await p.keyboard.press('Escape')
    await p.waitForSelector('[data-act=inspectHullDamage]:focus')
    await p.setViewportSize({width:800,height:720})
    await p.waitForSelector('[data-act=external]:focus')
    await p.screenshot({path:out+'/narrow.jpg',quality:86})
    assert.deepEqual((await p.evaluate(()=>window.readPatrol())).controls,report.steps[0].controls)
    assert.deepEqual(report.errors,[])
  }
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
