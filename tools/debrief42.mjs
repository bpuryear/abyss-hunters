// Run from repository root with BUILD=dist/Abyss.html OUT=results/debrief42 node tools/debrief42.mjs
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/debrief42')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  p.setDefaultTimeout(60000)
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  await p.goto(url)
  const click=a=>p.locator('[data-act='+a+']:visible').last().click()
  const capture=name=>p.screenshot({path:resolve(out,name+'.png')})
  await p.locator('[data-act=ocean]:visible').evaluate(button=>{button.click();document.querySelector('[data-act=pause]').click()})
  await p.waitForSelector('#sea:visible')
  await p.waitForSelector('[data-act=pause].active')
  await click('chart')
  await p.click('[data-rate="32"]')
  await click('pause')
  for(let i=0;i<25;i++){
    await p.waitForFunction(()=>document.querySelector('dialog[open]')||document.querySelector('[data-act=pause].active'))
    if(await p.isVisible('dialog[open]'))break
    console.log(await p.innerText('#clock'))
    // An assisted breach resets time compression to 1×. Resume the long run explicitly.
    await p.click('[data-rate="32"]')
    await click('pause')
  }
  await p.waitForSelector('#reviewTime')
  const slider=p.locator('#reviewTime')
  const rows=p.locator('#reviewLog button')
  const current=p.locator('#reviewLog button[aria-current=time]')
  const prev=p.locator('[data-review=previous]')
  const events=await rows.allTextContents()
  const bergen=events.filter(e=>e.includes('Bergen'))
  console.log(events)
  assert.equal(bergen.length,2)
  assert.match(bergen[0],/engine trouble\.$/)
  assert.match(bergen[1],/engine trouble cleared\.$/)
  const checks=[]
  async function verify(name,expected,focus){
    assert.equal(await current.count(),1)
    const selected=await current.innerText()
    const time=await slider.getAttribute('aria-valuetext')
    const visible=await current.evaluate(row=>{
      const r=row.getBoundingClientRect(),box=row.parentElement.getBoundingClientRect()
      return r.top>=box.top-1&&r.bottom<=box.bottom+1
    })
    const focused=await focus.evaluate(el=>el===document.activeElement)
    checks.push({name,selected,time,visible,focused})
    await writeFile(resolve(out,'checks.json'),JSON.stringify({events,checks},null,2))
    await capture(name)
    assert.equal(selected,expected)
    assert.equal(time,selected.slice(0,5))
    assert.ok((await p.innerText('#reviewReadout')).includes('Selected · '+time))
    assert.ok(visible&&focused,JSON.stringify(checks.at(-1)))
  }
  await p.mouse.move(3,3)
  await slider.press('End')
  await verify('end',events.at(-1),slider)
  await p.keyboard.press('Shift+Tab')
  for(let i=events.length-2;i>=events.indexOf(bergen[0]);i--){
    assert.ok(await prev.evaluate(el=>el===document.activeElement))
    await p.keyboard.press('Enter')
    await verify('previous-'+i,events[i],prev)
  }
  // Return to the final second before each independent keyboard selection.
  for(const [i,label] of bergen.entries()){
    await slider.press('End')
    await p.keyboard.press('Shift+Tab')
    for(let j=events.length-1;j>=events.indexOf(label);j--)await p.keyboard.press('Shift+Tab')
    await p.keyboard.press('Enter')
    await verify(i?'cleared':'trouble',label,current)
    await p.keyboard.press('Tab')
    assert.equal(await p.evaluate(()=>document.activeElement.textContent),events[events.indexOf(label)+1])
  }
  await slider.press('Home')
  await verify('home',events[0],slider)
  await p.keyboard.press('ArrowRight')
  assert.equal(await slider.getAttribute('aria-valuetext'),'00:01')
  await p.keyboard.press('End')
  await verify('final',events.at(-1),slider)
  assert.deepEqual(errors,[])
  console.log('PASS',build,out)
}finally{await browser.close()}
