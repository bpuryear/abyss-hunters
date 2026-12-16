// BUILD=/tmp/choice-before.html OUT=/tmp/ch-old node tools/crew-choice.mjs --baseline
// OUT=/tmp/ch-one node tools/crew-choice.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/crew-choice'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const viewport={width:960,height:600}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,viewport,scale:120,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],losses:[]}
function read(){
  const q=sel=>document.querySelector(sel),f=document.activeElement,r=f.getBoundingClientRect(),css=getComputedStyle(f)
  return {clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
    orders:['heading','speed','depth'].map(k=>q('#'+k).value),desk:!q('#patrolDesk').hidden,
    exterior:q('#game').classList.contains('exterior'),focus:f.id||f.dataset.act||f.tagName,
    outline:css.outline,ring:parseFloat(css.outlineWidth)>0&&css.outlineStyle!=='none'&&f!==document.body&&f.matches(':focus-visible')&&f.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),
    choice:q('#crewCall').checkVisibility()?q('#crewCall').innerText:'',
    actions:[...document.querySelectorAll('#crewCall button')].filter(el=>el.checkVisibility()).map(el=>el.dataset.act),
    hint:q('#hintText').innerText}
}
try{
  for(const exterior of [false,true])for(const key of ['Space','Enter'])for(const action of ['patch','declinePatch']){
    // Each key/action pair gets both views, once with the desk open and once closed.
    const open=(exterior!==(key==='Space'))!==(action==='patch')
    const name=[exterior?'sea':'chart',key,action,open?'open':'closed'].join('-')
    const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale:120})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=k=>p.keyboard.press(k)
    const shot=stage=>p.screenshot({path:out+'/'+name+'-'+stage+'.jpg',quality:85})
    const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const saves=await storage()
    for(const sel of ['#newPatrol','#training','[data-act=crewDrill]'])await p.locator(sel+':visible').press('Enter')
    await p.waitForSelector('#damageSheet[data-deck=support][data-ready=true]')
    await press('Escape')
    await p.waitForSelector('#crewCall button:visible')
    if(exterior){
      await press('v')
      await p.waitForSelector('#game.exterior #sea:visible')
    }
    await p.locator('#stationsToggle').press('Enter')
    if(!open)await press('Escape')
    const run={name,key,action,open,nav:open?'Shift+Tab':'Tab',tabs:0}
    report.runs.push(run)
    while(!await p.evaluate(id=>document.activeElement.dataset.act===id,action)){
      assert.ok(run.tabs++<32,'Unreachable crew choice '+name)
      await press(run.nav)
    }
    const before=run.before=await p.evaluate(read)
    assert.ok(before.paused&&before.clock==='03:03'&&before.desk===open&&before.exterior===exterior)
    assert.ok(before.ring,name+' missing focus')
    assert.deepEqual(before.actions,['patch','declinePatch'])
    await shot('before')
    await press(key)
    const after=run.after=await p.evaluate(read)
    await shot('after')
    assert.deepEqual(await storage(),saves)
    run.storageUnchanged=true
    assert.deepEqual(after.orders,before.orders)
    assert.equal(after.exterior,exterior)
    const effect=action==='patch'?/patch · 30s/i.test(after.choice):
      !after.choice&&/Patch saved for a later breach/i.test(after.hint)
    if(!effect||after.actions.length)report.losses.push(name+' action not applied')
    if(!after.paused||after.clock!==before.clock)report.losses.push(name+' pause changed')
    if(!after.ring||after.focus!=='stationsToggle'||after.desk)report.losses.push(name+' focus not restored to Stations')
    console.log(name,run.tabs,after.focus,after.paused,after.desk,after.choice.split('\n')[0],after.hint)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=!report.losses.length
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
