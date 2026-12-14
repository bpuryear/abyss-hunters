// Run from project root with node tools/crew31.mjs. Optional BUILD and OUT.
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/crew31')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  for(const [width,height] of [[1280,720],[1366,768]]){
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
  const errors=[]
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  const action=name=>p.locator('[data-act="'+name+'"]:visible').last()
  const click=name=>action(name).click()
  const clock=async()=> (await p.innerText('#clock')).slice(0,5)
  const capture=async name=>{
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.screenshot({path:resolve(out,name+'-'+width+'.png')})
  }
  const pausedChart=async target=>{
    await p.waitForSelector('[data-act=pause].active')
    assert.ok(await p.isVisible('#map')&&await p.isHidden('#sea'),'Expected chart')
    assert.equal(await clock(),target)
  }
  const advance=async target=>{
    for(let i=0;i<8&&await clock()<target;i++){
      const before=await clock()
      await click('nextEvent')
      await p.waitForSelector('[data-act=pause].active')
      assert.ok(await clock()>before,'Next event stalled')
    }
    await pausedChart(target)
  }
  const sheet=p.locator('#damageSheet')
  const quarters=sheet.locator('[data-room="1"]')
  const relief=sheet.locator('[data-support="1"]')
  const support=action('supportDeck')
  const checkHeader=async name=>{
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    assert.ok(await support.isVisible(),'Expected a visible supportDeck action')
    if(name==='breach')assert.ok(await support.isEnabled(),'Expected a usable supportDeck action')
    assert.match(await action('damage').innerText(),/Damage\s*\[D\]/i)
    await capture(name)
    const result=await p.locator('#top').evaluate(top=>{
      const r=top.getBoundingClientRect(),issues=[]
      if(r.left<0||r.right>innerWidth+0.5||r.top<0||r.bottom>innerHeight||top.scrollWidth>top.clientWidth+1)issues.push('header exceeds viewport')
      const boxes=[]
      for(const el of top.querySelectorAll('button,#clock,#weather,.nameplate')){
        const b=el.getBoundingClientRect()
        if(!b.width||!b.height||getComputedStyle(el).visibility==='hidden')continue
        const key=el.dataset.act||el.dataset.rate||el.id||el.className
        if(b.left<r.left-.5||b.right>r.right+.5||b.top<r.top-.5||b.bottom>r.bottom+.5)issues.push(key+' outside header')
        if(el.matches('button')&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1))issues.push(key+' text overflows')
        for(const [other,a] of boxes)if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>.5&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>.5)issues.push(key+' overlaps '+other)
        boxes.push([key,b])
      }
      return {issues,controls:boxes.length,width:r.width,height:r.height}
    })
    console.log(width,name,await clock(),await support.innerText(),result)
    assert.deepEqual(result.issues,[],name+' header layout')
  }
  await p.goto(url)
  await action('single').waitFor()
  await click('single')
  await p.waitForSelector('#sea:visible')
  await click('pause')
  await click('chart')
  await advance('01:15')
  await checkHeader('breach')
  await click('supportDeck')
  await p.waitForSelector('#damageSheet[data-deck=support][data-ready=true]')
  assert.match(await quarters.innerText(),/Quarters/i)
  await relief.click()
  assert.equal(await relief.getAttribute('aria-pressed'),'true')
  assert.match(await quarters.innerText(),/Assigned/i)
  await click('close')
  await pausedChart('01:15')
  await checkHeader('assigned')
  assert.match(await support.innerText(),/Support · Quarters\s+15s left · Crew 60s/i)
  await p.keyboard.press('Shift+d')
  await p.waitForSelector('#damageSheet[data-deck=support][data-ready=true]')
  await p.keyboard.press('d')
  await p.waitForSelector('#damageSheet[data-deck=main]')
  await p.keyboard.press('d')
  await p.waitForSelector('#damageSheet[data-deck=support]')
  await click('close')
  await advance('01:30')
  await checkHeader('complete')
  assert.match(await support.innerText(),/Done/i)
  assert.deepEqual(errors,[])
  await p.close()
  }
  console.log('PASS both desktop sizes',out)
}finally{await browser.close()}
