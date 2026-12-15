// BUILD=dist/Abyss.html node tools/locks51.mjs
// Two independent documents share a single browser origin and storage area.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const context=await browser.newContext({viewport:{width:1280,height:720}})
  const url='http://localhost/play',errors=[]
  await context.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  const a=await context.newPage(),b=await context.newPage()
  for(const page of [a,b]){
    page.setDefaultTimeout(30000)
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
    await page.goto(url)
    assert.ok(await page.evaluate(()=>!!navigator.locks),'Web Locks required for this check')
  }
  const press=(page,q)=>page.locator(q+':visible').last().evaluate(el=>{
    if(el.disabled)throw Error('Disabled '+el.innerText)
    el.click()
  })
  const click=(page,name)=>press(page,'[data-act='+name+']')
  const title=(page,text)=>page.waitForFunction(t=>document.querySelector('#panel[open] h2')?.textContent===t,text,{polling:50})
  const slots=page=>page.evaluate(()=>['abyss.single.1','abyss.single.1.backup'].map(k=>localStorage.getItem(k)))
  const request=async page=>{
    await click(page,'menu')
    await click(page,'saveBattle')
  }
  const snapshot=page=>page.evaluate(()=>({
    time:document.querySelector('#clock').textContent,
    paused:!!document.querySelector('[data-act=pause].active'),
    ammo:document.querySelector('[data-act=loadout]').textContent
  }))
  await a.bringToFront()
  await a.locator('[data-act=ocean]:visible').evaluate(el=>{
    el.click()
    document.querySelector('[data-act=pause]').click()
  })
  await click(a,'chart')
  const original=await snapshot(a)
  assert.ok(original.paused)
  assert.deepEqual(await slots(a),[null,null])

  // Return to the runner only after B really owns the lock. Its callback
  // stays alive until the test explicitly unlocks it.
  const lock=()=>b.evaluate(()=>new Promise((acquired,reject)=>{
    window.lockDone=navigator.locks.request('abyss.single.1',()=>new Promise(release=>{
      window.unlock=release
      acquired()
    }))
    window.lockDone.catch(reject)
  }))
  const unlock=()=>b.evaluate(()=>{window.unlock();return window.lockDone})
  await lock()
  await request(a)
  await title(a,'Battle not saved')
  assert.deepEqual(await slots(a),[null,null])
  assert.deepEqual(await snapshot(a),original)
  await unlock()
  await click(a,'close')
  await request(a)
  await title(a,'Battle saved')
  const first=await slots(a)
  assert.ok(first[0]&&first[1]===null)
  assert.deepEqual(await slots(b),first)
  await click(a,'close')

  // A leaves the replacement prompt open. B resumes A's checkpoint, changes
  // a single inventory selection and saves it using the normal UI.
  await request(a)
  await title(a,'Replace battle save?')
  await b.reload()
  await click(b,'continueBattle')
  await click(b,'loadout')
  await press(b,'#wakePanel [data-card="1"]')
  await request(b)
  await title(b,'Replace battle save?')
  await click(b,'replaceBattle')
  await title(b,'Battle saved')
  const second=await slots(b)
  assert.ok(second[0]&&second[0]!==first[0])
  assert.equal(second[1],first[0])
  assert.deepEqual(await slots(a),second)
  await click(a,'replaceBattle')
  await title(a,'Battle not saved')
  assert.deepEqual(await slots(a),second)
  assert.deepEqual(await slots(b),second)
  assert.deepEqual(await snapshot(a),original)
  // A failed Save and leave must keep A in the battle. After B releases
  // the lock, retrying requires a new confirmation and rotates B to backup.
  const leave=async()=>{
    await click(a,'menu')
    await click(a,'quit')
    await click(a,'leaveBattle')
    await title(a,'Replace battle save?')
    await click(a,'replaceBattle')
  }
  await click(a,'close')
  await lock()
  await leave()
  await title(a,'Battle not saved')
  assert.ok(await a.isVisible('#game')&&await a.isHidden('#home'))
  assert.deepEqual(await snapshot(a),original)
  assert.deepEqual(await slots(a),second)
  assert.deepEqual(await slots(b),second)
  await unlock()
  await click(a,'close')
  await leave()
  await a.waitForSelector('#home [data-act=continueBattle]:enabled')
  assert.ok(await a.isHidden('#game'))
  const rotated=[first[0],second[0]]
  assert.deepEqual(await slots(a),rotated)
  assert.deepEqual(await slots(b),rotated)
  assert.deepEqual(errors,[])
  console.log('PASS',build,{heldLockRejected:true,retrySaved:true,stalePromptRejected:true,
    bothSlotsPreserved:true,blockedLeaveStayedInGame:true,retryLeftWithBackup:true,clock:original.time})
}finally{await browser.close()}
