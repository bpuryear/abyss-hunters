// BUILD=dist/Abyss.html OUT=results/resume-route node tools/resume-route.mjs
import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'

const out=process.env.OUT||'results/resume-route'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
const hash=data=>createHash('sha256').update(data).digest('hex')
const baseline=process.argv.includes('--baseline')
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const cases=[
  ['quiet','00:00',9,'[99,7,0,[[0,"ocean204-2",0,"manual"]],847703655]'],
  ['busy','21:59',0,'[99,7,1319,[[0,"ocean204-2",0,"manual"],[0,"speed",0],[1319,"survey","Visual"]],748680654]']
]
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={viewport,sha256:hash(body),browser:browser.version(),runs:[],errors:[],losses:[]}
try{
  for(const [name,clock,speed,journal] of cases){
    const run={name,clock,steps:[]}
    report.runs.push(run)
    const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:journal}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const act=name=>p.locator('[data-act='+name+']:visible')
    async function checkHold(expected){
      if(edge){
        await p.click('#stationsToggle')
        await p.getByRole('button',{name:'Camera',exact:true}).click()
      }
      assert.equal(await act('holdView').getAttribute('aria-pressed'),expected)
      if(edge)await p.click('#deskClose')
    }
    const paused=()=>p.waitForSelector('[data-act=pause].active:visible')
    const chart=()=>p.waitForSelector('#game:not(.exterior) #map:visible')
    const sea=()=>p.waitForSelector('#game.exterior #sea:visible')
    async function capture(step){
      await p.evaluate(()=>document.fonts.ready.then(()=>true))
      const state=await p.evaluate(step=>{
        const q=sel=>document.querySelector(sel)
        const f=document.activeElement
        const root=q(step==='resume'?'.menuBrief':step==='watch'?'#panel':'#game')
        const snapshot={step,focus:f.dataset.act||f.id||f.tagName,focusRing:f.matches(':focus-visible'),
          text:root.innerText}
        if(step!=='resume'){
          snapshot.clock=q('#clock').innerText
          snapshot.rate=q(q('#stationsToggle')?.getClientRects().length?'[data-act=rate]':'[data-rate].active').innerText
          snapshot.paused=!!q('[data-act=pause].active')
          snapshot.orders=['heading','speed','depth'].map(id=>q('#'+id).value)
          snapshot.actual=['heading','speed','depth'].map(id=>q('#'+id+'Val').innerText)
          snapshot.exit=q('.dist').textContent
        }
        return snapshot
      },step)
      run.steps.push(state)
      await p.screenshot({path:out+'/'+name+'-'+step+'.jpg',quality:88})
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),journal)
      if(step==='resume')return state
      assert.equal(state.clock.split(' ')[0],clock)
      assert.equal(state.rate,'1×')
      assert.ok(state.paused)
      assert.equal(state.orders[1],String(speed+1))
      if(step!=='chart'){
        const initial=run.steps[1]
        assert.deepEqual(state.orders,initial.orders)
        assert.deepEqual(state.actual,initial.actual)
        assert.equal(state.exit,initial.exit)
      }
      if(state.focus==='BODY')report.losses.push(name+' '+step+' has no focused control')
      return state
    }
    await p.goto(url)
    // One unsaved change creates a real interruption distinct from the manual save.
    await act('continueBattle').click()
    await chart()
    await paused()
    assert.equal(await p.inputValue('#speed'),String(speed))
    const edge=await p.isVisible('#stationsToggle')
    if(edge)await p.click('[data-helm-edit=speed]')
    await p.locator('#speed').press('ArrowRight')
    await p.reload()
    if(await p.isVisible('#chooseSave'))await p.click('#chooseSave')
    await p.mouse.move(1,1)
    await act('resumeTab').focus()
    const title=await capture('resume')
    assert.equal(title.focus,'resumeTab')
    assert.ok(title.text.includes(clock+' elapsed'))
    assert.ok(title.text.includes('Speed '+(speed+1)+' kn'))
    if(name==='busy'){
      for(const text of ['98:01 left','Assignment due 22:00','Report in 12s'])
        if(!title.text.includes(text))report.losses.push('Resume missing '+text)
    }
    await p.keyboard.press('Enter')
    await chart()
    await paused()
    const initial=await capture('chart')
    assert.match(initial.exit,/East exit/)
    await p.keyboard.press('v')
    await sea()
    const exterior=await capture('exterior')
    if(!baseline){
      assert.equal(initial.focus,edge?'external':'chart')
      assert.equal(exterior.focus,'chart')
      assert.ok(initial.focusRing&&exterior.focusRing)
      await act('watchHistory').click({trial:true,timeout:3000})
    }
    // Give the modal a known keyboard return point.
    if(baseline)await act('chart').focus()
    await p.keyboard.press('k')
    await p.waitForSelector('#watchHistory:visible')
    assert.ok(await p.evaluate(()=>document.querySelector('#panel').contains(document.activeElement)))
    assert.equal(await p.inputValue('#logClock'),String(JSON.parse(journal)[2]))
    await capture('watch')
    await p.keyboard.press('Escape')
    await p.waitForSelector('#panel[open]',{state:'hidden'})
    await sea()
    const closed=await capture('closed')
    if(closed.focus!=='chart')report.losses.push(name+' Watch returned focus to '+closed.focus)
    await p.keyboard.press('v')
    await chart()
    const back=await capture('back')
    if(back.text!==initial.text)report.losses.push(name+' chart text changed on return')
    if(!baseline){
      assert.equal(back.focus,edge?'external':'chart')
      await p.keyboard.press('v')
      await sea()
      await p.keyboard.press('Shift+g')
      await checkHold('true')
      await act('watchHistory').click()
      await p.waitForSelector('#watchHistory:visible')
      await p.keyboard.press('Escape')
      await p.waitForSelector('#panel[open]',{state:'hidden'})
      await p.keyboard.press('v')
      await chart()
      await p.keyboard.press('v')
      await sea()
      await checkHold('true')
      await paused()
    }
    // A second reload checks the full replay journal for stray commands.
    await p.reload()
    if(await p.isVisible('#chooseSave'))await p.click('#chooseSave')
    await act('resumeTab').waitFor()
    const restored=await p.evaluate(()=>sessionStorage.getItem('abyss.long.tab.1'))
    const replay=JSON.parse(restored.split('|')[1])
    const expected=JSON.parse(journal)
    expected[3].push([expected[2],'speed',speed+1])
    assert.deepEqual(replay.slice(0,4),expected.slice(0,4))
    run.journalMatched=true
    if(!baseline){
      await act('resumeTab').click()
      await chart()
      await paused()
      await p.keyboard.press('v')
      await sea()
      await checkHold('false')
    }
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=true
  console.log(report.losses)
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
