// The 06:55 restore before ordering a repair includes a long crew forecast.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const raw='[95,28,415,[[0,"ocean199-2",0,"manual"]],2600315001]'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core210/scroll'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const log={raw,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[]}
try{
  const p=await browser.newPage({viewport:{width:1152,height:720}})
  p.on('pageerror',e=>log.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),raw)
  await p.goto('http://localhost/play')
  await p.click('[data-act=continueBattle]')
  await p.waitForSelector('#map:visible')
  const state=()=>p.evaluate(()=>['heading','speed','depth'].map(id=>document.getElementById(id).value).concat(document.querySelector('#clock').innerText,localStorage.getItem('abyss.single.1')))
  const before=await state()
  const key=k=>p.keyboard.press(k)
  const layout=()=>p.evaluate(()=>{
    const panel=document.querySelector('#panel'),r=panel.querySelector('.routeReadings')
    const footer=panel.querySelector('footer')
    const buttons=[...footer.querySelectorAll('button')].map(b=>{
      const rect=b.getBoundingClientRect()
      const clear=[.1,.5,.9].every(t=>b.contains(document.elementFromPoint(rect.x+t*rect.width,rect.y+t*rect.height)))
      return {action:b.dataset.act,clear}
    })
    return {buttons,top:r.scrollTop,overflow:r.scrollHeight-r.clientHeight,footerTop:footer.getBoundingClientRect().top,
      forecastBottom:r.getBoundingClientRect().bottom,outerOverflow:panel.scrollHeight-panel.clientHeight}
  })
  await key('q')
  await p.waitForSelector('#panel[open] h2:focus')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await key('Enter')
  assert.ok(await p.isVisible('#panel[open] h2:focus'))
  await key('Tab')
  assert.ok(await p.isVisible('.routeReadings:focus-visible'))
  log.start=await layout()
  assert.equal(log.start.top,0)
  assert.ok(log.start.overflow>0)
  await key('End')
  await p.waitForFunction(()=>{
    const r=document.querySelector('.routeReadings')
    return Math.abs(r.scrollTop+r.clientHeight-r.scrollHeight)<=1
  },null,{timeout:3000})
  log.end=await layout()
  assert.equal(log.end.footerTop,log.start.footerTop)
  for(const l of [log.start,log.end]){
    assert.equal(l.outerOverflow,0)
    assert.ok(l.forecastBottom<=l.footerTop)
    assert.deepEqual(l.buttons.map(b=>b.action),['close','confirmPassage','bookExit'])
    assert.ok(l.buttons.every(b=>b.clear))
  }
  await p.screenshot({path:out+'/end.jpg',quality:75})
  // A resize that makes everything visible must restore the short tab order.
  await p.setViewportSize({width:1440,height:1200})
  await p.waitForSelector('.routeReadings[tabindex="-1"]',{timeout:3000})
  await p.setViewportSize({width:1152,height:720})
  await p.waitForSelector('.routeReadings[tabindex="0"]',{timeout:3000})
  // Simulate enlarged text independently of viewport resizing.
  await p.evaluate(()=>{
    const sizes=[...document.querySelectorAll('#panel, #panel *')].map(el=>[el,parseFloat(getComputedStyle(el).fontSize)])
    for(const [el,size] of sizes)el.style.fontSize=size*1.2+'px'
  })
  log.enlarged=await layout()
  assert.equal(log.enlarged.outerOverflow,0)
  assert.ok(log.enlarged.overflow>log.end.overflow)
  assert.ok(log.enlarged.buttons.every(b=>b.clear))
  await key('Escape')
  assert.ok(await p.isVisible('[data-act=pause].active'))
  assert.deepEqual(await state(),before)
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
