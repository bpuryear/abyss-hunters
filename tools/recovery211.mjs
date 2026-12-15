// Restore the 0.210 repair fixture once. Subsequent reloads must use the
// checkpoint written by the player through the in-game save dialog.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'
import {clock} from '../operations.js'

const fixture='[95,28,415,[[0,"ocean199-2",0,"manual"],[415,"support",0],[415,"repair",null],[415,"survey","Visual"]],3684468380]'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core211/recovery'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viewport={width:1280,height:720}
const log={viewport,fixture,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[]}
try{
  const p=await browser.newPage({viewport})
  p.setDefaultTimeout(10000)
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  await p.evaluate(raw=>localStorage.setItem('abyss.single.1',raw),fixture)
  const paused=()=>p.isVisible('[data-act=pause].active')
  async function click(selector){
    const el=p.locator(selector+':visible')
    const r=await el.boundingBox()
    assert.ok(r&&await el.isEnabled(),selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(1,1)
    await p.clock.fastForward(100)
  }
  async function resume(){
    await p.reload()
    await click('[data-act=continueBattle]')
    await p.waitForSelector('#map:visible')
    await p.evaluate(()=>document.fonts.ready)
    assert.ok(await paused())
  }
  async function save(name){
    for(const act of ['menu','saveBattle','replaceBattle'])await click('[data-act='+act+']')
    await p.locator('#panel[open] h2').filter({hasText:'Battle saved'}).waitFor()
    log[name]=await p.evaluate(()=>localStorage.getItem('abyss.single.1'))
    return decodeBattle(log[name]).state
  }
  const elapsed=async()=>(await p.innerText('#clock')).split(' / ')[0]
  // Advance the browser clock at 1x. Do not step or patch the game state.
  async function runTo(time){
    for(let i=0;i<45&&await elapsed()!==clock(time);i++){
      if(await paused())await p.keyboard.press('Space')
      await p.clock.fastForward(1000)
    }
    if(!await paused())await p.keyboard.press('Space')
    await p.clock.fastForward(100)
    assert.equal(await elapsed(),clock(time))
  }
  async function snapshot(name,time,order,actual){
    const remaining=Math.max(475-time,0)
    const row=log[name]={
      time:await elapsed(),paused:await paused(),
      helm:await Promise.all(['heading','speed','depth'].map(id=>p.inputValue('#'+id))),
      actual:await p.innerText('#speedVal:visible'),
      label:(await p.innerText('#speedVal + .ordered:visible')).replace(/\s+/g,' '),
      spoken:await p.getAttribute('#speed','aria-valuetext'),
      disabled:await p.locator('#speedControls :is(button,input), #helm .thermal button').evaluateAll(els=>els.map(e=>e.disabled))
    }
    assert.equal(row.time,clock(time))
    assert.ok(row.paused)
    assert.equal(row.helm[1],String(order))
    assert.equal(row.actual,actual+' kn')
    assert.equal(row.label,'Set '+order+' kn'+(remaining?' Repair '+remaining+'s':''))
    assert.deepEqual(row.disabled,remaining?[true,true,true,true]:[order===0,false,false,false])
    if(remaining)assert.match(row.spoken,/locked until 07:55/i)
    else assert.doesNotMatch(row.spoken,/locked|queued/i)
    return row
  }
  const capture=name=>p.screenshot({path:out+'/'+name+'.jpg',quality:55})
  await resume()
  await snapshot('initial',415,0,9)
  await runTo(445)
  const halfway=await snapshot('halfway',445,0,0)
  const saved=await save('checkpoint')
  assert.equal(saved.time,445)
  assert.equal(saved.repairing,30)
  await resume()
  assert.deepEqual(await snapshot('restored',445,0,0),halfway)
  await runTo(474)
  await p.keyboard.press('v')
  for(let i=0;i<60&&!await p.isVisible('#sea');i++)await p.clock.fastForward(100)
  await p.clock.fastForward(150)
  assert.ok(await p.isVisible('#game.bridge.bridgeRepair #sea'))
  await capture('lastSecond')
  await snapshot('lastSecond',474,0,0)
  await runTo(475)
  await snapshot('unlocked',475,0,0)
  assert.ok(await p.isVisible('#game.bridge:not(.bridgeRepair) #sea'))
  await capture('unlocked')
  await runTo(479)
  await snapshot('stillStopped',479,0,0)
  await click('#speedControls button:last-child')
  await snapshot('ordered',479,1,0)
  await runTo(483)
  const moving=await snapshot('moving',483,1,1)
  assert.ok(await p.isVisible('#game.bridge:not(.bridgeRepair) #sea'))
  await capture('moving')
  const final=await save('afterRepair')
  assert.equal(final.repairing,0)
  assert.equal(final.targetSpeed,1)
  assert.equal(final.time,483)
  await resume()
  assert.deepEqual(await snapshot('reloaded',483,1,1),moving)
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
