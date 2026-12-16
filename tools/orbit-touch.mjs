// BUILD=dist/Abyss.html OUT=results/orbit-touch node tools/orbit-touch.mjs
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline')
const url='http://localhost/play',key='abyss.single.1'
const raw='[99,7,0,[[0,"ocean204-2",0,"manual"],[0,"heading",37],[0,"speed",10],[0,"depth",39]],386443104]'
const out=process.env.OUT||'results/orbit-touch',body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viewport=process.argv.includes('--desktop')?{width:1920,height:1080}:{width:1440,height:900}
const report={baseline,viewport,raw,browser:b.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],losses:[],errors:[]}
try{
  const p=await b.newPage({viewport,hasTouch:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:key,value:raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto(url)
  await p.locator('[data-act=continueBattle]').press('Enter')
  await p.waitForSelector('#map:visible')
  await p.keyboard.press('v')
  await p.waitForSelector('#game.exterior #sea:visible')
  await p.keyboard.press('Shift+g')
  const cdp=await p.context().newCDPSession(p)
  const touch=(type,...xs)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,
    touchPoints:xs.map((x,id)=>({x,y:330,id:id+1}))})
  async function sample(stage){
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    const row=await p.evaluate(()=>{
      const q=s=>document.querySelector(s)
      return {angle:q('#lookDirection').textContent,held:q('#watch').dataset.camera,
        moving:q('#watch').classList.contains('orbiting'),time:q('#clock').innerText,
        paused:!!q('[data-act=pause].active'),orders:['heading','speed','depth'].map(id=>+q('#'+id).value)}
    })
    console.log(stage,row.angle,row.moving,row.held)
    report.runs.push({stage,...row})
    if(stage!=='end')assert.equal(row.held,'Held')
    assert.ok(row.paused)
    assert.equal(row.time,stage==='photo-exit-before'?'00:00 / 120:00':'00:00')
    assert.deepEqual(row.orders,[37,10,39])
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),raw)
    if(['first','second','continued'].includes(stage))await p.screenshot({path:out+'/'+stage+'.jpg',quality:87})
    return row
  }
  const check=(ok,msg)=>{if(!ok)report.losses.push(msg)}
  const start=await sample('start')
  await touch('Start',360)
  await touch('Move',430)
  const first=await sample('first')
  await touch('Start',430,720)
  await touch('Move',430,810)
  const second=await sample('second')
  check(start.angle!==first.angle&&first.moving,'first touch failed')
  check(first.angle===second.angle,'second touch turned view')
  await touch('Cancel')
  const cancel=await sample('cancel')
  check(!cancel.moving&&cancel.angle===second.angle,'cancel changed view or left drag active')
  await p.mouse.move(400,330)
  await p.mouse.down()
  await p.mouse.move(470,330)
  const mouse=await sample('mouse')
  await touch('Start',810)
  await touch('End')
  const released=await sample('released')
  check(released.moving&&released.angle===mouse.angle,'touch release interrupted mouse')
  await p.mouse.move(540,330)
  const continued=await sample('continued')
  check(continued.angle!==mouse.angle,'mouse drag lost')
  await p.mouse.up()
  const up=await sample('up')
  check(!up.moving&&up.angle===continued.angle,'mouse release changed view or left drag active')
  await p.keyboard.press('p')
  await p.selectOption('#orbit','bow')
  // CDP can return before a coalesced move reaches the canvas.
  await p.evaluate(()=>{
    window.moves=[]
    document.querySelector('#sea').addEventListener('pointermove',e=>{
      if(e.pointerType==='touch')window.moves.push({x:e.clientX,id:e.pointerId})
    })
  })
  await touch('Start',360)
  await touch('Start',360,720)
  await touch('Move',360,810)
  await p.waitForFunction(()=>window.moves.some(m=>m.x===810))
  report.secondPreset=await p.inputValue('#orbit')
  check(report.secondPreset==='bow','second touch cancelled photo preset')
  await touch('Move',430,810)
  await p.waitForFunction(()=>window.moves.some(m=>m.x===430))
  report.moves=await p.evaluate(()=>window.moves)
  assert.equal(await p.inputValue('#orbit'),'free')
  await touch('End')
  await p.keyboard.press('Escape')
  const restored=await sample('restored')
  check(restored.angle===up.angle,'photo changed held view')
  // Keep the mouse button down while the keyboard changes who owns the sea.
  await p.evaluate(()=>{
    document.querySelector('#sea').addEventListener('pointerdown',e=>{window.dragId=e.pointerId})
  })
  const ownsPointer=()=>p.evaluate(()=>document.querySelector('#sea').hasPointerCapture(window.dragId))
  async function beginDrag(){
    await p.mouse.move(420,360)
    await p.mouse.down()
    await p.mouse.move(490,360)
    assert.ok(await ownsPointer())
  }
  for(const mode of ['photo','watch','chart','photo-exit']){
    const prior=report.runs.at(-1).angle
    if(mode==='photo-exit')await p.keyboard.press('p')
    await beginDrag()
    const before=await sample(mode+'-before')
    if(mode!=='photo-exit')assert.ok(before.moving)
    if(mode==='photo'){
      await p.keyboard.press('p')
      await p.selectOption('#orbit','bow')
    }else if(mode==='watch'){
      await p.keyboard.press('k')
      await p.waitForSelector('#allLog:visible')
    }else if(mode==='chart'){
      await p.keyboard.press('v')
      await p.waitForSelector('#game:not(.exterior) #map:visible')
    }else await p.keyboard.press('Escape')
    const captured=await ownsPointer()
    check(!captured,mode+' kept capture')
    await p.mouse.move(640,360)
    if(mode==='photo'){
      report.presetAfterMove=await p.inputValue('#orbit')
      check(report.presetAfterMove==='bow','old drag cleared Bow')
      await p.screenshot({path:out+'/bow.jpg',quality:87})
    }
    if(mode!=='photo-exit')await p.keyboard.press(mode==='chart'?'v':'Escape')
    await p.waitForSelector('#game.exterior:not(.photo) #sea:visible')
    await p.mouse.move(720,360)
    const back=await sample(mode+'-back')
    await p.mouse.up()
    check(!back.moving,mode+' left drag active')
    check(back.angle===(mode==='photo-exit'?prior:before.angle),mode+' turned held view')
    if(mode==='watch')await p.screenshot({path:out+'/returned.jpg',quality:87})
    await beginDrag()
    const fresh=await sample(mode+'-fresh')
    check(fresh.moving&&fresh.angle!==back.angle,mode+' blocked fresh drag')
    await p.mouse.up()
  }
  await p.keyboard.press('Shift+g')
  const end=await sample('end')
  assert.ok(!end.moving&&!end.held)
  assert.deepEqual(report.errors,[])
  console.log(report.losses)
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await b.close()
}
