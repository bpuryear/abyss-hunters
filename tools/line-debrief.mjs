// BUILD=/tmp/campaign-before.html OUT=/tmp/line-old node tools/line-debrief.mjs --baseline
// OUT=/tmp/line-new node tools/line-debrief.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {newFront,advance,standing} from '../front.js'
import {writeFront,readFront} from '../checkpoint.js'
import {sortie,order,step} from '../sim.js'
import {savePatrol,loadPatrol} from '../save.js'
import {clock} from '../operations.js'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/line-debrief'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
// Play Rime to its last tick on a fresh campaign or the level turn-12 board
// from north-line.test.js. Restore that tick through the normal patrol save.
function fixture(win,last){
  const seed=Number(process.env.SEED||(baseline?2004:1987))
  const front=last?{...newFront(seed),turn:12,front:[0,0,0,0,0]}:newFront(seed)
  const s=sortie(front,0)
  if(win)order(s,'guide')
  let prior
  while(!s.result){prior=structuredClone(s);step(s)}
  assert.equal(s.result,win?'win':'loss')
  const b=s.battle
  const expected=advance(front,0,{win,hull:s.hull,ammo:b.ammo,repairs:s.repairs,systems:b.own})
  assert.equal(expected.result,last?s.result:null)
  const slots={options:JSON.stringify({scale:120})}
  const db={getItem:k=>slots[k]??null,setItem:(k,v)=>{slots[k]=v}}
  assert.ok(writeFront(front,db)&&savePatrol(prior,db))
  const restored=loadPatrol(db).state
  step(restored)
  assert.deepEqual(restored,s)
  return {slots,s,expected}
}

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
try{
  for(const last of [false,true])for(const win of [true,false]){
    const {slots,s,expected}=fixture(win,last)
    const name=(last?'final-':'opening-')+s.result
    const run={name,seed:s.battle.c.seed,time:clock(s.time),result:expected.result,report:expected.report}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width:960,height:600},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:Object.entries(slots).map(([name,value])=>({name,value}))}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const shot=stage=>p.screenshot({path:out+'/'+name+'-'+stage+'.jpg',quality:90})
    const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const before=await storage(),line='abyss.line.1'
    await p.locator('#home [data-act=resume]').click()
    await p.waitForSelector('#panel[open] #reason:visible')
    run.dialog=await p.locator('#panel').evaluate(panel=>{
      const q=sel=>panel.querySelector(sel),f=document.activeElement
      const fits=el=>{
        const r=el.getBoundingClientRect()
        return r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.height>0
      }
      const summary=q('details summary')
      return {screen:panel.dataset.screen,title:q('h2').innerText,focus:f.id||f.dataset.act||f.tagName,
        reason:q('#reason').innerText,confirmed:q('#confirmed')?.innerText,summary:summary?.innerText,
        action:q('[data-act=returnLine]').innerText,inline:q('.timeSheet').checkVisibility(),
        fits:[panel,q('h2'),q('#reason'),q('[data-act=returnLine]'),summary,q('#confirmed')].filter(Boolean).every(fits)
          &&panel.scrollWidth<=panel.clientWidth&&panel.scrollHeight<=panel.clientHeight}
    })
    await shot('result')
    console.log(name,run.dialog)
    const after=await storage(),history=JSON.parse(after.history)
    assert.equal(history.length,1)
    assert.equal(history[0].win,win)
    assert.equal(history[0].time,s.time)
    assert.equal(history[0].outcome,s.reason)
    assert.deepEqual(readFront({getItem:key=>after[key]}),{front:expected,recovered:false})
    assert.deepEqual(after,{...before,[line]:JSON.stringify(expected),[line+'.backup']:slots[line],history:after.history})
    run.board={front:expected.front,turn:expected.turn,previousPreserved:true}
    const d=run.dialog
    assert.equal(d.reason,s.reason)
    if(d.screen!=='campaignResult'||d.focus!=='panelTitle'||!d.confirmed||!d.summary||d.inline||!d.fits)
      report.losses.push(name+' missing named result, neutral focus, confirmation, folded Review or fit')
    if(!baseline){
      assert.match(d.summary,/Review/i)
      const signed=n=>n>0?'+'+n:String(n)
      const shift=(from,to)=>signed(from)+' → '+signed(to)
      const c=s.battle.c
      const facts=await p.locator('#confirmed dl div').evaluateAll(rows=>Object.fromEntries(rows.map(row=>[row.firstElementChild.innerText,row.lastElementChild.innerText])))
      assert.deepEqual(facts,{Rime:shift(c.front[0],expected.front[0]),Push:win?'Blocked':'Lost one step',
        Balance:shift(standing(c).balance,standing(expected).balance),
        ...(last?{Campaign:win?'Won':'Lost'}:{'Next turn':'2 / 12'})})
      for(const action of ['returnLine',...(last?['newWar']:[]),'home']){
        await p.keyboard.press('Tab')
        assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),action)
      }
      await p.keyboard.press('Tab')
      assert.ok(await p.locator('#panel details summary:focus').count())
      await p.keyboard.press('Enter')
      const sheet=p.locator('#panel details[open] .timeSheet')
      await sheet.waitFor({state:'visible'})
      run.times=await sheet.locator('tbody td').allInnerTexts()
      const stamp=t=>t==null?'—':clock(t)
      assert.deepEqual(run.times,['Station',stamp(s.battle.times.own[0]),stamp(s.battle.times.other[0])])
      assert.ok((await sheet.innerText()).includes(clock(s.deadline)))
      assert.ok(await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth))
      await shot('review')
      await p.keyboard.press('Enter')
      assert.ok(!await sheet.isVisible())
      if(last){
        const panel=p.locator('#panel')
        const text=await panel.innerText()
        await panel.locator('[data-act=newWar]').press('Enter')
        await p.waitForSelector('#panel[data-screen=campaignSeed] [data-act=returnLine]:focus')
        await p.keyboard.press('Escape')
        await p.waitForSelector('#panel[data-screen=campaignResult] [data-act=newWar]:focus')
        assert.equal(await panel.innerText(),text)
        assert.deepEqual(await storage(),after)
        run.cancelledRestart=true
      }
    }
    await p.locator('#panel [data-act=returnLine]').press('Enter')
    await p.waitForSelector('#panel[data-screen=northLine] [data-act=newWar]')
    await shot('board')
    assert.equal(await p.locator('#panel [data-pick]:enabled').count(),last?0:5)
    if(last)assert.ok((await p.innerText('#panel')).includes(expected.reason))
    assert.deepEqual(await storage(),after)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=!report.losses.length
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
