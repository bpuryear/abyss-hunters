// BUILD=/tmp/passage-before.html OUT=/tmp/recovery-old node tools/passage-recovery.mjs --baseline
// OUT=results/passage-recovery node tools/passage-recovery.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {create,step} from '../sim.js'
import {savePatrol,loadPatrol} from '../save.js'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/passage-recovery'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const primary='abyss.1',backup=primary+'.backup'
await mkdir(out,{recursive:true})

// With no orders, series 1987 loses the recorder at 23:05. Load at 23:01
// and let the browser play the final four seconds without changing the patrol.
function fixture(seconds){
  const state=create(1987),slots={}
  const db={getItem:k=>slots[k]??null,setItem:(k,v)=>{slots[k]=v}}
  for(let i=0;i<seconds;i++)step(state)
  assert.ok(!state.result&&savePatrol(state,db))
  assert.equal(loadPatrol(db).state.time,seconds)
  return slots[primary]
}
const initial=fixture(1381),early=fixture(790),replacement=fixture(1100),damaged='{unreadable'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Resume a 23:01 primary or backup. After defeat, keep both slots or replace the offered save in another tab.',
  runs:[],errors:[],losses:[]}

async function check(mode,recovered,stale){
  const before=recovered?[damaged,initial]:[initial,early]
  const run={mode,recovered,stale,stages:{}}
  report.runs.push(run)
  const context=await browser.newContext({viewport:{width:1280,height:720},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[primary,backup].map((name,i)=>({name,value:before[i]}))}
  ]}})
  await context.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  context.on('page',page=>page.on('pageerror',e=>report.errors.push(e.message)))
  const p=await context.newPage()
  const slots=()=>p.evaluate(keys=>keys.map(k=>localStorage.getItem(k)),[primary,backup])
  const history=()=>p.evaluate(()=>localStorage.getItem('history'))
  async function capture(name){
    const stage=run.stages[name]=await p.evaluate(()=>{
      const q=s=>document.querySelector(s),f=document.activeElement,r=f.getBoundingClientRect()
      return {home:q('#home').checkVisibility(),game:q('#game').checkVisibility(),
        title:q('#panel[open] h2')?.innerText,text:q('#panel[open]')?.innerText,
        warning:q('#resultWarning')?.innerText,disabled:q('[data-act=resumePassage]')?.disabled,
        clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),location:q('#menuLocation').innerText,
        focus:f.dataset.act||f.id||f.tagName,ring:f.matches(':focus-visible'),
        hit:f.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),
        actions:[...document.querySelectorAll('#panel[open] button:enabled')].filter(el=>el.checkVisibility()).map(el=>el.dataset.act||el.id)}
    })
    await p.screenshot({path:out+'/'+mode+'-'+name+'.jpg',quality:90})
    console.log(mode,name,stage.title||stage.location||stage.clock,stage.focus)
    return stage
  }
  await p.goto(url)
  await p.locator('#home [data-act=resume]').press('Enter')
  if(recovered){
    assert.equal((await capture('initial-recovery')).title,'Previous save restored')
    await p.locator('#panel [data-act=close]').press('Enter')
  }
  await p.waitForSelector('#panel[open] [data-act=replay]')
  const result=await capture('result')
  assert.match(result.text,/Kestrel secured the recorder first/)
  assert.match(result.clock,/^23:05/)
  assert.deepEqual(await slots(),before)
  if(!result.actions.includes('resumePassage'))report.losses.push(mode+' missing earlier save')
  if(!baseline){
    assert.ok(result.actions.includes('resumePassage'))
    assert.match(result.text,recovered?/Backup.*23:01/:/Previous save.*23:01/)
    const after=stale?(recovered?[damaged,replacement]:[replacement,initial]):before
    const savedHistory=await history()
    if(stale){
      // When the primary is unreadable, change only the backup string.
      const other=await context.newPage()
      await other.goto(url)
      await other.evaluate(({primary,backup,after})=>{
        localStorage.setItem(backup,after[1])
        if(localStorage.getItem(primary)!==after[0])localStorage.setItem(primary,after[0])
      },{primary,backup,after})
      // The receiving tab can observe the backup write before the primary.
      // Wait for the replacement to finish propagating before testing stale input.
      await p.waitForFunction(({primary,backup,after})=>
        localStorage.getItem(primary)===after[0]&&localStorage.getItem(backup)===after[1],
        {primary,backup,after},{polling:50,timeout:5000})
      assert.deepEqual(await slots(),after)
    }
    await p.locator('#panel [data-act=resumePassage]').press('Enter')
    const next=await capture('after')
    assert.deepEqual(await slots(),after)
    assert.ok(next.ring&&next.hit)
    if(stale){
      assert.equal(next.title,result.title)
      assert.match(next.warning,/changed/i)
      assert.ok(next.disabled&&next.focus==='home')
      await p.keyboard.press('Enter')
      const end=await capture('return')
      assert.ok(end.home&&!end.game)
      assert.match(end.location,/18:20/)
    }else{
      assert.ok(next.game&&!next.title&&next.paused&&next.focus==='pause')
      assert.match(next.clock,/^23:01/)
    }
    assert.deepEqual(await slots(),after)
    assert.equal(await history(),savedHistory)
    run.savesAndHistoryUnchanged=true
  }
  await context.close()
}

try{
  await check('unchanged',false,false)
  await check('backup',true,false)
  if(!baseline){
    await check('stale',false,true)
    await check('prior-only',true,true)
  }
  assert.deepEqual(report.errors,[])
  report.passed=!report.losses.length
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
