// Compare with BUILD=../Abyss-0.201.0.html. Override OUT or CHROME as needed.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {busyJournal} from "../busy202.js"

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BUILD?.endsWith('Abyss-0.201.0.html')??false
const out=process.env.OUT||'docs/evidence/core202/'+(baseline?'before':'play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})

const log={runs:[],baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[]}
async function check(viewport){
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  await p.evaluate(raw=>localStorage.setItem('abyss.single.1',raw),busyJournal)
  await p.reload()
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const r=await p.locator('[data-act=continueBattle]').boundingBox()
  assert.ok(r&&r.y+r.height<viewport.height)
  await p.mouse.move(r.x+r.width/2,r.y+r.height/2)
  await tick(200)
  const run={viewport,title:await p.innerText('.menuBrief')}
  log.runs.push(run)
  const capture=name=>p.screenshot({path:out+'/'+name+'-'+viewport.width+'.jpg',quality:80})
  await capture('title')
  const lines=await p.locator('.menuBrief p:visible, .menuColumns').evaluateAll(els=>els.map(el=>{
    const {top,bottom}=el.getBoundingClientRect()
    return {id:el.id||el.className,top,bottom,overflow:el.scrollWidth>el.clientWidth}
  }))
  run.lines=lines
  if(!baseline){
    assert.match(run.title,/Repair 60s/i)
    assert.match(run.title,/Workshop 45s/i)
    assert.match(run.title,/Report (in )?12s/i)
    assert.ok(lines.every((l,i)=>!l.overflow&&(!i||lines[i-1].bottom<=l.top)))
  }else assert.doesNotMatch(run.title,/Report/)
  assert.match(run.title,/Space to resume/)
  await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
  await p.mouse.move(1,1)
  await tick(250)
  run.clock=await p.innerText('#clock')
  assert.match(run.clock,/06:15/)
  await tick(2100)
  assert.equal(await p.innerText('#clock'),run.clock)
  assert.ok(await p.isVisible('[data-act=pause].active'))
  assert.ok(await p.isVisible('#map')&&!await p.isVisible('#game.exterior'))
  assert.ok(!await p.isVisible('#panel[open]'))
  await capture('chart')
  if(process.argv.includes('--check-order')){
    await p.keyboard.press('k')
    await tick(300)
    run.crew=await p.innerText('#crewRecord')
    assert.match(run.crew,/Order · Workshop next second/)
    await capture('crew')
    await p.keyboard.press('Escape')
    await tick(300)
    assert.equal(await p.innerText('#clock'),run.clock)
  }
  await p.keyboard.press('o')
  await tick(300)
  assert.ok(await p.isVisible('#game.folded'))
  run.folded=await p.innerText('#hintText')
  assert.equal(await p.innerText('#clock'),run.clock)
  if(viewport.width===1152)await capture('folded')
  if(!baseline){
    assert.ok(await p.isVisible('#hintText'))
    assert.match(run.folded,/Report in 12s/)
    assert.match(run.title,/06:15 elapsed · 15:45 left/)
    assert.match(run.title,/Report in 12s .*Workshop 45s .*Repair 60s/)
    // A damaged primary falls back to the same journal. Keep the folded
    // layout through reload and preserve the recovery warning.
    await p.evaluate(()=>{
      const key='abyss.single.1'
      localStorage.setItem(key+'.backup',localStorage.getItem(key))
      localStorage.setItem(key,'invalid')
    })
    await p.reload()
    const recovery=p.locator('[data-act=continueBattle]')
    assert.match(await recovery.innerText(),/Recover battle/)
    const box=await recovery.boundingBox()
    await p.mouse.click(box.x+box.width/2,box.y+box.height/2)
    await tick(500)
    assert.ok(await p.isVisible('#game.folded'))
    run.recovered=await p.innerText('#hintText')
    assert.match(run.recovered,/Recovered earlier battle save · Report in 12s · Space to resume/)
    assert.equal(await p.innerText('#clock'),run.clock)
    assert.ok(await p.isVisible('[data-act=pause].active'))
    if(viewport.width===1152)await capture('recovery')
  }
  await p.close()
}
try{
  await check({width:1152,height:720})
  await check({width:1440,height:900})
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
