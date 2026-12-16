// BUILD=/tmp/photo-before.html OUT=/tmp/photo-before node tools/photo-return.mjs --baseline
// OUT=results/photo-return node tools/photo-return.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'results/photo-return'
const url='http://localhost/play',key='abyss.single.1',viewport={width:1280,height:720}
const raw='[95,1987,0,[[0,"ocean199-2",0,"manual"]],3303584804]'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],losses:[]}
try{
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:key,value:raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const press=k=>p.keyboard.press(k)
  const act=name=>p.locator('[data-act='+name+']:visible')
  const hold=p.locator('[data-act=holdView]')
  const shell=()=>p.waitForSelector('#game.patrolShell.exterior:not(.photo) #sea:visible')
  async function capture(name){
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
    const state=await p.evaluate(()=>{
      const q=sel=>document.querySelector(sel),f=document.activeElement
      const r=f.getBoundingClientRect(),style=getComputedStyle(f)
      const desk=q('#patrolDesk')
      const panel=desk.getBoundingClientRect()
      return {focus:f.id||f.dataset.act||f.tagName,desk:desk.hidden?null:desk.dataset.page,
        visible:f!==document.body&&f.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)),
        ringFits:!desk.contains(f)||r.top>=panel.top+5&&r.bottom<=panel.bottom-5,
        ring:f.matches(':focus-visible')&&(parseFloat(style.outlineWidth)>0||style.boxShadow!=='none'),
        held:q('[data-act=holdView]').getAttribute('aria-pressed')==='true',
        angle:q('#lookDirection').textContent,indicator:q('#lookDirection').getClientRects().length>0,
        controls:{clock:q('#clock').textContent.split(' ')[0],paused:!!q('[data-act=pause].active'),
          orders:['heading','speed','depth'].map(k=>+q('#'+k).value),rate:q('[data-rate].active').dataset.rate}}
    })
    await p.screenshot({path:out+'/'+name+'.jpg',quality:90})
    assert.deepEqual(state.controls,{clock:'00:00',paused:true,orders:[36,9,38],rate:'1'},name)
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),raw)
    return state
  }
  await p.goto(url)
  await act('continueBattle').click()
  await p.waitForSelector('[data-act=pause].active')
  await p.mouse.move(1,1)
  await press('v')
  await shell()
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  for(const name of ['escape','return','keep']){
    const run={name}
    report.runs.push(run)
    if(await hold.getAttribute('aria-pressed')!=='true')await press('Shift+g')
    await p.waitForSelector('#lookDirection:visible')
    const menu=name==='return'
    if(menu){
      await p.locator('#stationsToggle').press('Enter')
      await p.getByRole('button',{name:'Camera',exact:true}).press('Enter')
      await act('photo').focus()
    }else await act('watchHistory').focus()
    run.before=await capture(name+'-before')
    assert.ok(run.before.held&&run.before.indicator)
    assert.match(run.before.angle,/\d+°/)
    assert.equal(run.before.focus,menu?'photo':'watchHistory')
    if(menu)await press('Enter')
    else{
      await p.keyboard.down('p')
      await p.keyboard.down('p')
      await p.keyboard.up('p')
    }
    await p.waitForSelector('#photoTools:visible')
    assert.equal(await p.isVisible('#patrolDesk'),false)
    assert.equal(await act('leavePhoto').evaluate(el=>el===document.activeElement),true)
    await p.selectOption('#orbit','bow')
    assert.equal(await p.inputValue('#orbit'),'bow')
    run.photo=await capture(name+'-bow')
    if(name==='escape')await press('Escape')
    else await act(menu?'leavePhoto':'keepPhoto').press('Enter')
    await shell()
    await p.waitForFunction(()=>document.querySelector('#lookDirection').textContent.includes('°'))
    const after=run.after=await capture(name+'-after')
    const focus=after.focus===run.before.focus&&after.desk===run.before.desk
    if(!focus||!after.visible||!after.ring)report.losses.push(name+' focus '+after.focus)
    if(name==='keep'){
      assert.ok(!after.held,'Keep angle retained the previous hold')
      assert.notEqual(after.angle,run.before.angle)
    }else{
      if(!after.held||!after.indicator)report.losses.push(name+' lost hold')
      if(after.angle!==run.before.angle)report.losses.push(name+' changed bearing')
    }
    for(const selector of ['#stationsToggle','[data-act=chart]','[data-act=watchHistory]','[data-act=pause]'])
      assert.ok(await p.isVisible(selector),selector)
    console.log(name,run.before.angle,after.angle,after.focus,after.held)
    if(after.desk)await press('Escape')
  }
  await p.setViewportSize({width:1280,height:900})
  await p.locator('#stationsToggle').press('Enter')
  await p.getByRole('button',{name:'Camera',exact:true}).press('Enter')
  await act('photo').press('Enter')
  await p.waitForSelector('#photoTools:visible')
  await p.setViewportSize({width:960,height:600})
  await press('Escape')
  await shell()
  const short=report.short=await capture('short')
  if(short.focus!=='photo'||!short.visible||!short.ring||!short.ringFits)report.losses.push('short desk focus '+short.focus)
  if(short.desk)await press('Escape')
  // Opening from a control removed by a breakpoint change must leave
  // a usable focus target. The editor should also ignore other view keys.
  await act('watchHistory').focus()
  await press('p')
  await p.waitForSelector('#photoTools:visible')
  await press('v')
  await press('k')
  await p.setViewportSize({width:959,height:720})
  await p.waitForSelector('#game.photo:not(.folded)')
  await press('p')
  await p.waitForSelector('#game.exterior:not(.photo)')
  const narrow=report.narrow=await capture('narrow')
  if(!narrow.visible||!narrow.ring)report.losses.push('narrow focus '+narrow.focus)
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
