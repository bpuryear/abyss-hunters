// BUILD=/tmp/photo-before.html OUT=/tmp/photo-before node tools/photo-return.mjs --baseline
// OUT=results/photo-return node tools/photo-return.mjs
// OUT=results/camera-return node tools/photo-return.mjs --camera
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
// Use the same keyboard route with the lock still held on resize.
// A locator can auto-scroll its target, so measure visibility before
// moving focus and use ordinary Tab presses to traverse the desk.
async function cameraReturn(scale,inset){
  const id=scale+(inset?'-inset':'')
  const p=await browser.newPage({viewport:{width:1280,height:900},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:key,value:raw}]}
  ]}})
  const run={id,scale,inset}
  report.runs.push(run)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const press=k=>p.keyboard.press(k)
  const act=name=>p.locator('[data-act='+name+']:visible')
  const sample=async stage=>{
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    const s=run[stage]=await p.evaluate(()=>{
      const q=sel=>document.querySelector(sel),desk=q('#patrolDesk')
      function box(el){
        const {x,y,width:w,height:h}=el.getBoundingClientRect()
        const hits=[[w/2,h/2],[4,4],[w-4,4],[4,h-4],[w-4,h-4]].map(([a,b])=>
          el.contains(document.elementFromPoint(x+a,y+b)))
        return {x,y,w,h,hits}
      }
      const f=document.activeElement
      return {desk:box(desk),heading:box(q('#deskTitle')),close:box(q('#deskClose')),photo:box(q('[data-act=photo]')),
        focus:f.dataset.act||f.id,ring:f.matches(':focus-visible')&&parseFloat(getComputedStyle(f).outlineWidth)>0,
        held:q('#watch').dataset.camera,angle:q('#lookDirection').textContent,
        clock:q('#clock').textContent,paused:!!q('[data-act=pause].active'),rate:q('[data-rate].active').dataset.rate,
        inset:!q('#map').hidden,orders:['heading','speed','depth'].map(k=>+q('#'+k).value)}
    })
    assert.equal(s.held,'Held')
    assert.equal(s.angle,'View 274° W')
    assert.equal(s.clock,'00:00')
    assert.ok(s.paused&&s.rate==='1'&&s.inset===inset)
    assert.deepEqual(s.orders,[36,9,38])
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),raw)
    assert.ok(s.focus==='photo'&&s.ring&&s.photo.hits.every(Boolean),stage)
    if(!s.close.hits.every(Boolean)||!s.heading.hits.every(Boolean))report.losses.push(id+' '+stage+' header')
    await p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:90})
    return s
  }
  await p.goto(url)
  await act('settings').click()
  await p.selectOption('#scale',String(scale))
  await press('Escape')
  await act('continueBattle').click()
  await p.waitForSelector('#game.patrolShell #map:visible')
  await p.mouse.move(1,1)
  await press('v')
  await p.waitForSelector('#game.exterior #sea:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
  await press('Shift+g')
  await p.locator('#stationsToggle').press('Enter')
  await p.getByRole('button',{name:'Camera',exact:true}).press('Enter')
  if(inset)await act('inset').press('Enter')
  await act('photo').focus()
  await sample('large')
  await press('Enter')
  await p.waitForSelector('#photoTools:visible')
  await p.selectOption('#orbit','bow')
  await p.setViewportSize({width:960,height:600})
  await press('Escape')
  const returned=await sample('returned')
  assert.deepEqual([returned.desk.w,returned.desk.h],[340,356])
  await press('Enter')
  await p.waitForSelector('#photoTools:visible')
  await press('Escape')
  await sample('reopened')
  await press('Tab')
  run.tab=await p.evaluate(()=>document.activeElement.dataset.helmEdit||document.activeElement.id)
  assert.equal(run.tab,'heading')
  await press('Shift+Tab')
  await sample('back')
  run.rows=[]
  for(let i=0;i<20;i++){
    await press('Shift+Tab')
    const row=await p.evaluate(()=>{
      const f=document.activeElement,r=f.getBoundingClientRect(),h=document.querySelector('#patrolDesk header').getBoundingClientRect()
      return {name:f.dataset.act||f.id,top:r.top,bottom:r.bottom,headerEnd:h.bottom,
        visible:f.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),ring:f.matches(':focus-visible')}
    })
    run.rows.push(row)
    assert.ok(row.visible&&row.ring,row.name)
    if(row.name==='deskClose')break
    if(!baseline)assert.ok(row.top>=row.headerEnd+4,row.name+' behind header')
  }
  assert.equal(run.rows.at(-1).name,'deskClose')
  // Walk back through the same controls, then test uninterrupted
  // Enter → Escape → Escape → Space from the original Photo button.
  for(const expected of [...run.rows.slice(0,-1).reverse().map(row=>row.name),'photo']){
    await press('Tab')
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),expected)
  }
  await press('Enter')
  await p.waitForSelector('#photoTools:visible')
  await press('Escape')
  await p.waitForSelector('#game.patrolShell.exterior #patrolDesk:visible')
  await press('Escape')
  assert.equal(await p.evaluate(()=>document.activeElement.id),'stationsToggle')
  // Sample the first displayed tick even when WebGL slows the test host.
  await p.evaluate(()=>{
    const clock=document.querySelector('#clock')
    const watch=new MutationObserver(()=>{
      if(clock.textContent==='00:00')return
      window.firstTick=clock.textContent
      watch.disconnect()
    })
    watch.observe(clock,{childList:true,subtree:true,characterData:true})
  })
  await press('Space')
  await p.waitForFunction(()=>window.firstTick)
  run.resumed=await p.evaluate(()=>window.firstTick)
  assert.equal(run.resumed,'00:01')
  assert.ok(!await p.isVisible('#patrolDesk')&&!await p.isVisible('#photoTools')&&!await p.isVisible('[data-act=pause].active'))
  console.log(id,returned.close.hits,run.tab,run.resumed)
  await p.close()
}

async function standard(){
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
  await p.setViewportSize({width:899,height:720})
  await p.waitForSelector('#game.photo:not(.folded)')
  await press('p')
  await p.waitForSelector('#game.exterior:not(.photo)')
  const narrow=report.narrow=await capture('narrow')
  if(!narrow.visible||!narrow.ring)report.losses.push('narrow focus '+narrow.focus)
}
try{
  if(process.argv.includes('--camera')){
    for(const [scale,inset] of [[100,false],[120,false],[120,true]])await cameraReturn(scale,inset)
  }else await standard()
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
