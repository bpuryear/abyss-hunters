// BUILD=/tmp/dispatch-three.html OUT=/tmp/expiry-choices node tools/crew-expiry-choices.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const out=process.env.OUT||'results/crew-expiry-choices'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
try{
  for(const [view,width,height,scale] of [['chart',960,600,120],['exterior',1280,720,100]])for(const action of ['patch','declinePatch']){
    const name=view+'-'+action,run={view,width,height,scale,action}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const now=new Date('2026-01-01')
    await p.clock.install({time:now})
    const press=k=>p.keyboard.press(k),shot=stage=>p.screenshot({path:out+'/'+name+'-'+stage+'.jpg',quality:86})
    const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    const read=()=>p.evaluate(()=>{
      const q=sel=>document.querySelector(sel)
      return {time:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
        rate:q('[data-rate].active').dataset.rate,exterior:q('#game').classList.contains('exterior'),
        orders:['heading','speed','depth'].map(id=>q('#'+id).value),
        task:q('#crewTask').checkVisibility()?q('#crewTask').innerText:'',hint:q('#hintText').innerText,
        buttons:[...document.querySelectorAll('#crewCall button')].filter(b=>b.checkVisibility()).length}
    })
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const before=await storage()
    if(!await p.isVisible('#training'))await p.locator('#newPatrol').press('Enter')
    for(const sel of ['#training','[data-act=crewDrill]'])await p.locator(sel+':visible').press('Enter')
    await p.waitForSelector('#damageSheet[data-deck=support][data-ready=true]')
    await press('Escape')
    if(view==='exterior'){
      await press('v')
      await p.waitForSelector('#game.exterior #sea:visible')
    }
    await p.clock.pauseAt(new Date(+now+60000))
    run.before=await read()
    assert.ok(run.before.time==='03:03'&&run.before.paused&&run.before.buttons===2)
    // Track transient messages too, even between the two accelerated samples.
    const notices=await p.evaluateHandle(()=>{
      const seen=[]
      const observer=new MutationObserver(records=>{
        for(const record of records)for(const node of record.addedNodes)
          if(/patch window closed/i.test(node.textContent))seen.push(node.textContent)
      })
      for(const id of ['crewCall','hintText','nextChange'])observer.observe(document.getElementById(id),{childList:true,subtree:true})
      return seen
    })
    await p.locator('#crewCall [data-act='+action+']').press('Enter')
    run.decision=await read()
    if(action==='declinePatch')assert.match(run.decision.hint,/Patch saved for a later breach/)
    for(let i=0;i<5;i++)await press('t')
    for(const [stage,elapsed,time] of [['chosen',0,'03:03'],['deadline',375,'03:15'],['past',250,'03:23']]){
      if(stage==='deadline')await press('Space')
      if(elapsed)await p.clock.fastForward(elapsed)
      const state=run[stage]=await read()
      assert.equal(state.time,time)
      assert.equal(state.rate,'32')
      assert.equal(state.paused,!elapsed)
      assert.equal(state.exterior,view==='exterior')
      assert.deepEqual(state.orders,run.before.orders)
      assert.equal(state.buttons,0)
      if(action==='patch')assert.match(state.task,/Drive patch · \d+s/i)
      else{
        assert.equal(state.task,'')
      }
      await shot(stage)
    }
    run.expiries=await notices.jsonValue()
    assert.deepEqual(run.expiries,[])
    await press('k')
    await press('/')
    await p.keyboard.type('patch window closed')
    const rows=p.locator('#allLog [data-time]:visible')
    run.matches=await rows.evaluateAll(list=>list.map(el=>({time:+el.dataset.time,text:el.innerText})))
    await shot('watch')
    // The drill includes one earlier unanswered offer at 01:51.
    assert.deepEqual(run.matches.map(row=>row.time),[111])
    assert.equal(await p.inputValue('#logClock'),'203')
    await press('Escape')
    await press('Escape')
    assert.ok(await p.locator('#panel').isHidden())
    assert.deepEqual(await read(),run.past)
    assert.deepEqual(await storage(),before)
    run.storageUnchanged=true
    console.log(name,run.deadline.time,run.deadline.rate,run.deadline.task,run.matches)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
