// BUILD=/tmp/keys-before.html OUT=/tmp/remap-old node tools/remap-keys.mjs --baseline
// OUT=results/remap-keys node tools/remap-keys.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/remap-keys'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Keyboard remapping in title and pause Settings. Real chart and Watch input after reload.',
  stages:{},losses:[],errors:[]}

const p=await browser.newPage({viewport:{width:1440,height:900},storageState:{cookies:[],origins:[
  {origin:new URL(url).origin,localStorage:[{name:key,value:fixture}]}
]}})
p.on('pageerror',e=>report.errors.push(e.message))
await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
const press=k=>p.keyboard.press(k)
const defaults={view:'KeyV',log:'KeyK',rate:'KeyT',pause:'Space'}
const changed={view:'KeyK',log:'KeyV',rate:'KeyA',pause:'KeyF'}
const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).sort()))
async function capture(stage){
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  const s=report.stages[stage]=await p.evaluate(ids=>{
    const q=sel=>document.querySelector(sel),f=document.activeElement,game=q('#game')
    const visible=sel=>!!q(sel)?.checkVisibility({visibilityProperty:true})
    return {focus:f.id||f.dataset.act||f.tagName,conflict:visible('#swapKeys')&&visible('#cancelKeys'),
      warning:visible('#keyConflict')?q('#keyConflict').innerText:null,
      hints:Object.fromEntries(['pause','rate','external','chart','log','watchHistory'].map(id=>{
        const el=q('[data-act='+id+']')
        return [id,{title:el.title,key:el.getAttribute('aria-keyshortcuts'),text:el.innerText,visible:el.checkVisibility()}]
      })),
      brief:visible('.menuBrief')?q('.menuBrief').innerText:null,
      bindings:Object.fromEntries(ids.map(id=>[id,q('select#bind-'+id)?.value??null])),
      watch:visible('#watchHistory'),search:q('#reportSearch')?.value,exterior:game.classList.contains('exterior'),
      game:game.hidden?null:{clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
        rate:q('[data-rate].active').dataset.rate,orders:['heading','speed','depth'].map(id=>+q('#'+id).value)}}
  },Object.keys(defaults))
  await p.screenshot({path:out+'/'+stage+'.jpg',quality:90})
  if(s.game)assert.deepEqual(s.game.orders,[36,0,38],stage)
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),fixture)
  console.log(stage,s.focus,s.game?.clock,s.game?.rate)
  return s
}
const select=(id,code)=>p.selectOption('#bind-'+id,code)
const open=async selector=>{
  await p.locator(selector+' [data-act=settings]').press('Enter')
  await p.waitForSelector('#settings-controls:visible')
}
async function exitSettings(){
  await press('Escape')
  await p.waitForSelector('#settingsPage',{state:'hidden'})
}
async function verify(keys,prefix,rate){
  const letter=code=>code==='Space'?code:code.slice(3).toLowerCase()
  const paused=async()=>p.isVisible('[data-act=pause].active')
  const stable=s=>{
    assert.ok(s.game.paused)
    assert.equal(s.game.rate,String(rate))
    if(rate===1)assert.equal(s.game.clock,'03:24')
  }
  const chart=await capture(prefix+'-chart')
  stable(chart)
  if(!baseline){
    for(const [id,key] of Object.entries({pause:keys.pause,rate:keys.rate,external:keys.view,chart:keys.view,log:keys.log,watchHistory:keys.log})){
      const hint=chart.hints[id],label=key.replace(/^Key/,'')
      assert.equal(hint.key,label,id)
      assert.ok(hint.title.includes('('+label),hint.title)
    }
    const watch=chart.hints.watchHistory
    assert.ok(watch.visible&&watch.text.includes(keys.log.slice(3)))
    assert.equal(await p.innerText("[data-act=watchHistory] kbd"),keys.log.slice(3))
    assert.equal(await p.innerText("[data-act=external] kbd"),keys.view.slice(3))
  }
  await press(letter(keys.log))
  await p.waitForSelector('#panel[open] #watchHistory')
  await press('/')
  await p.keyboard.type('vkaf t')
  const watch=await capture(prefix+'-search')
  assert.ok(watch.watch&&!watch.exterior)
  assert.equal(watch.search,'vkaf t')
  stable(watch)
  await press('Escape')
  assert.equal(await p.inputValue('#reportSearch'),'')
  await press('Escape')
  await p.waitForSelector('#panel',{state:'hidden'})
  await press(letter(keys.view))
  await p.waitForSelector('#game.exterior #sea:visible')
  const sea=await capture(prefix+'-exterior')
  assert.ok(sea.exterior&&!sea.watch)
  stable(sea)
  await press(letter(keys.view))
  await p.waitForSelector('#game:not(.exterior) #map:visible')
  if(!baseline){
    // Test unused bindings on the chart, away from Space-activated buttons.
    await p.focus('[data-act=rate]:visible')
    await press('Tab')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'map')
    await press(rate===1?'t':'a')
    await press(rate===1?'Space':'f')
    const unbound=await capture(prefix+'-unbound')
    stable(unbound)
    assert.ok(!unbound.watch&&!unbound.exterior)
  }
  await press(letter(keys.rate))
  const faster=await capture(prefix+'-rate')
  assert.equal(faster.game.rate,String(2*rate))
  assert.ok(faster.game.paused)
  await press(letter(keys.pause))
  assert.equal(await paused(),false)
  await press(letter(keys.pause))
  const stopped=await capture(prefix+'-pause')
  assert.ok(stopped.game.paused)
  assert.equal(stopped.game.rate,String(2*rate))
}
try{
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.mouse.move(1,1)
  await open('#home')
  const title=await capture('title')
  if(!title.bindings.view)report.losses.push('No key assignments in Settings')
  if(!baseline){
    assert.deepEqual(title.bindings,defaults)
    const before=await storage()
    await p.focus('#bind-view')
    await select('view','KeyK')
    const conflict=await capture('conflict')
    assert.ok(conflict.conflict)
    assert.match(conflict.warning,/K.*Watch log/i)
    assert.equal(conflict.focus,'bind-view')
    assert.deepEqual(conflict.bindings,{...defaults,view:'KeyK'})
    assert.deepEqual(await storage(),before)
    await p.click('#cancelKeys')
    const canceled=await capture('canceled')
    assert.ok(!canceled.conflict)
    assert.equal(canceled.focus,'bind-view')
    assert.deepEqual(canceled.bindings,defaults)
    assert.deepEqual(await storage(),before)
    await p.focus('#bind-view')
    await select('view','KeyK')
    await p.click('#swapKeys')
    assert.deepEqual((await capture('swapped')).bindings,{...defaults,view:'KeyK',log:'KeyV'})
    const beforeBrowse=await storage()
    await p.focus('#bind-pause')
    for(let i=0;i<4;i++)await press('ArrowDown')
    assert.equal(await p.inputValue('#bind-pause'),'KeyK')
    assert.equal(await p.isVisible('#swapKeys'),false)
    assert.match(await p.innerText('#keyConflict'),/Space is reserved/)
    await press('Escape')
    assert.equal(await p.inputValue('#bind-pause'),'Space')
    assert.deepEqual(await storage(),beforeBrowse)
    await select('rate','KeyA')
    await p.click('#applyKey')
    await p.focus('#bind-pause')
    await select('pause','KeyF')
    await press('Tab')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'cancelKeys')
    await press('Tab')
    await press('Enter')
    assert.deepEqual((await capture('changed')).bindings,changed)
  }
  await exitSettings()
  await p.reload()
  await open('#home')
  const restored=await capture('reloaded')
  if(!baseline)assert.deepEqual(restored.bindings,changed)
  await exitSettings()
  await p.focus('[data-act=continueBattle]:visible')
  const titleHint=await capture('title-hint')
  if(!baseline)assert.match(titleHint.brief,/F to resume/i)
  await press('Enter')
  await p.waitForSelector('#game.patrolShell #map:visible')
  await verify(baseline?defaults:changed,'first',1)
  await press('Escape')
  await open('#panel')
  const menu=await capture('pause-settings')
  if(!baseline){
    assert.deepEqual(menu.bindings,changed)
    await p.click('#resetKeys')
    assert.deepEqual((await capture('reset')).bindings,defaults)
  }
  await exitSettings()
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'settings')
  await press('Escape')
  await p.waitForSelector('#panel',{state:'hidden'})
  if(!baseline)await verify(defaults,'default',2)
  assert.deepEqual(report.errors,[])
  report.passed=report.losses.length===0
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
