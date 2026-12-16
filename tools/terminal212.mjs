// Check actual chart selection and journal continuity in the middle of a berth queue.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {decodeBattle,encodeBattle,record} from '../single-check.js'
import {clock} from '../operations.js'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core212/play'
await mkdir(out,{recursive:true})
const seed=7,mode='ocean207-2',time=1470,id='G3'
const s=startEncounter(seed,false,0,true,mode,'manual')
s.battle.wake.automatic=true
const inputs=[[0,mode,0,'manual']]
order(s,'speed',0)
record(inputs,s,'speed',0)
while(s.time<time&&!s.result){step(s);respond(s)}
assert.equal(s.time,time)
const fixture=encodeBattle(s,inputs)
const member=s.battle.convoy.members.find(m=>m.id===id)
const subject=member.name
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),fixture,time,subject,runs:[],errors:[]}
async function check(viewport){
  const run={viewport}
  report.runs.push(run)
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto('http://localhost/play')
  await p.evaluate(raw=>localStorage.setItem('abyss.single.1',raw),fixture)
  const snap=name=>p.screenshot({path:out+'/'+viewport.width+'-'+name+'.jpg',quality:67})
  const click=act=>p.click('[data-act='+act+']:visible')
  const key=k=>p.keyboard.press(k)
  const readings=()=>p.evaluate(()=>({
    orders:['heading','speed','depth'].map(k=>document.getElementById(k).value),
    clock:document.querySelector('#clock').innerText,
    helm:document.querySelector('#helmMode').innerText,
    paused:!!document.querySelector('[data-act=pause].active')
  }))
  async function resume(){
    await p.reload()
    await click('continueBattle')
    await p.waitForSelector('#map:visible')
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const controls=await readings()
    assert.ok(controls.paused)
    assert.equal(controls.clock,clock(time)+' / 120:00')
    assert.match(controls.helm,/Manual/)
    assert.equal(controls.orders[1],'0')
    return controls
  }
  async function inspect(select){
    await key('i')
    await p.waitForSelector('#convoySheet:visible')
    if(select)await p.click('[data-inspect='+id+']')
    return memberView(id,subject)
  }
  async function memberView(expected,name){
    const chosen=await p.getAttribute('#convoySheet [aria-pressed=true][data-inspect]','data-inspect')
    assert.equal(chosen,expected)
    const details=await p.innerText('#memberReport')
    assert.ok(details.startsWith(name+' · '))
    const history=await p.innerText('#memberHistory')
    assert.match(history,/Recent activity\s+\d+:\d+/i)
    for(const selector of ['#memberReport > span','#memberHistory li:first-child']){
      const readable=await p.locator(selector).evaluate(el=>{
        const boxes=[...el.getClientRects()].filter(r=>r.width&&r.height)
        return boxes.length>0&&boxes.every(r=>[r.top+2,r.bottom-2].every(y=>
          el.contains(document.elementFromPoint(r.left+r.width/2,y))))
      })
      assert.ok(readable,expected+' '+selector)
    }
    return {chosen,details,history}
  }
  async function checkCargo(controls,puffin,loading){
    await p.click('[data-inspect=G2]')
    const bergen=await memberView('G2','Bergen')
    await snap(loading?'bergen-loading':'bergen-waiting')
    const notice=loading?'Bergen cargo → Puffin · Loading 27:15':'Bergen cargo waiting since 02:30'
    for(const view of [puffin,bergen]){
      assert.ok(view.details.includes(notice),view.details)
      assert.equal(view.details.includes('Puffin departure 29:15 → 32:15'),loading)
    }
    assert.deepEqual(await readings(),controls)
    await p.click('[data-inspect=G3]')
    assert.deepEqual(await memberView(id,subject),puffin)
    assert.deepEqual(await readings(),controls)
    return bergen
  }
  async function watch(){
    await key('k')
    await p.waitForSelector('#allLog:visible')
    const log=await p.innerText('#allLog')
    assert.ok(log.includes(subject))
    return log
  }
  run.before=await resume()
  assert.deepEqual(run.before.orders,['36','0','38'])
  run.selected=await inspect(true)
  assert.match(run.selected.details,/After Bergen · Crew starts 27:15/)
  assert.match(run.selected.details,/Southbound 29:15 · Original 28:00/)
  run.bergenWaiting=await checkCargo(run.before,run.selected,false)
  await click('frameCivilian')
  assert.deepEqual(await readings(),run.before)
  run.log=await watch()
  assert.match(run.log,/Crew busy\. Southbound 29:15 instead of 28:00/)
  await snap('watch')
  await key('Escape')
  for(const action of ['menu','saveBattle','replaceBattle'])await click(action)
  await p.locator('#panel[open] h2').filter({hasText:'Battle saved'}).waitFor({timeout:10000})
  run.saved=await p.evaluate(()=>localStorage.getItem('abyss.single.1'))
  assert.equal(run.saved,fixture)
  assert.deepEqual(decodeBattle(run.saved).state.battle.convoy,s.battle.convoy)
  run.after=await resume()
  assert.deepEqual(run.after,run.before)
  run.restored=await inspect(false)
  await snap('restored')
  assert.deepEqual(run.restored,run.selected)
  await key('Escape')
  assert.equal(await watch(),run.log)
  await key('Escape')
  assert.deepEqual(await readings(),run.before)
  // Advance the restored journal through the actual time controls.
  for(let i=0;i<5;i++)await key('t')
  await key('Space')
  await p.waitForFunction(()=>{
    const [m,s]=document.querySelector('#clock').innerText.split(' / ')[0].split(':').map(Number)
    return 60*m+s>=1635
  },null,{timeout:20000})
  if(!(await readings()).paused)await key('Space')
  run.later=await readings()
  assert.ok(run.later.paused)
  assert.deepEqual(run.later.orders,run.before.orders)
  run.loading=await inspect(false)
  await snap('loading')
  assert.match(run.loading.details,/North berth · Crew until 32:15/)
  assert.match(run.loading.details,/Southbound 32:15 · Original 28:00/)
  run.bergenLoading=await checkCargo(run.later,run.loading,true)
  await key('Escape')
  run.laterLog=await watch()
  assert.equal(run.laterLog.split('Puffin takes Bergen’s delayed cargo. Southbound 32:15 instead of 29:15.').length,2)
  await key('Escape')
  await p.context().close()
}
try{
  for(const viewport of [{width:1152,height:720},{width:1440,height:900}])await check(viewport)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
