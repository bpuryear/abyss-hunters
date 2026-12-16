// BUILD=/tmp/pre-receipt.html OUT=/tmp/receipt-before node tools/booking-focus.mjs --baseline
// OUT=results/booking-focus node tools/booking-focus.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const out=process.env.OUT||'results/booking-focus',baseline=process.argv.includes('--baseline')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const {raw}=JSON.parse(await readFile('docs/evidence/core203/play/report.json','utf8')).runs[1]
const viewport={width:1280,height:720},url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],losses:[]}
try{
  for(const name of ['chart','exterior','shortcut']){
    const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:raw}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const run={name},press=k=>p.keyboard.press(k)
    report.runs.push(run)
    const task=p.locator('#patrolTaskNow'),desk=p.locator('#patrolDesk'),book=p.locator('[data-act=bookExit]')
    const controls=()=>p.evaluate(()=>({
      clock:document.querySelector('#clock').innerText,paused:!!document.querySelector('[data-act=pause].active'),
      rate:document.querySelector('[data-rate].active').dataset.rate,
      orders:['heading','speed','depth'].map(k=>document.getElementById(k).value)
    }))
    async function capture(step){
      await p.screenshot({path:out+'/'+name+'-'+step+'.jpg',quality:88})
      assert.deepEqual(await controls(),run.before,name+' '+step)
    }
    await p.goto(url)
    await p.click('[data-act=continueBattle]')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    run.before=await controls()
    assert.ok(run.before.paused&&run.before.clock.startsWith('06:55')&&run.before.rate==='1')
    if(name==='exterior'){
      await press('v')
      await p.waitForSelector('#game.exterior #sea:visible')
    }
    if(name==='shortcut'){
      const opener=p.locator('#stationsToggle')
      assert.ok(await opener.isVisible()&&await opener.isEnabled())
      await opener.focus()
      await press('q')
    }else{
      await task.click()
      await p.getByRole('button',{name:/Port waits/i}).press('Enter')
    }
    await p.waitForSelector('#passageReview:visible')
    assert.equal(await p.innerText('#panel h2'),'Port waits')
    assert.ok(await p.isVisible('#panel h2:focus'))
    await p.mouse.move(1,1)
    for(let i=0;i<4&&!await book.evaluate(el=>el===document.activeElement);i++)await press('Tab')
    assert.ok(await book.evaluate(el=>el===document.activeElement))
    await capture('offer')
    await press('Enter')
    await p.waitForSelector('#panel[open]',{state:'hidden'})
    run.receipt=await task.evaluate(el=>{
      const f=document.activeElement,r=el.getBoundingClientRect()
      return {text:el.innerText,focus:f.id||f.dataset.act||f.tagName,ring:f.matches(':focus-visible'),
        closed:document.querySelector('#patrolDesk').hidden,
        visible:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&
          el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1&&
          el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
    })
    await capture('receipt')
    assert.ok(run.receipt.visible)
    assert.equal(run.receipt.text.match(/East booked\s*·\s*90\s*s/gi)?.length,1)
    const expected=name==='shortcut'?'stationsToggle':'patrolTaskNow'
    if(!run.receipt.closed||run.receipt.focus!==expected||!run.receipt.ring)report.losses.push(name)
    // On the old build the disabled opener stranded focus. Recover only
    // after recording the loss so the booking and history checks still run.
    if(baseline&&!run.receipt.closed)await press('Escape')
    if(name==='shortcut'||baseline&&run.receipt.focus!==expected)await task.focus()
    if(!baseline)assert.ok(run.receipt.closed&&run.receipt.focus===expected&&run.receipt.ring,name)
    await press('Enter')
    await desk.waitFor()
    run.orders=await p.innerText('#orderDetails')
    assert.match(run.orders,/East[^\n]*90\s*s/i)
    assert.match(run.orders,/West[^\n]*210\s*s/i)
    assert.ok(await p.isDisabled('#patrolDesk [data-act=changeLane]'))
    await capture('orders')
    await press('Escape')
    assert.ok(!await desk.isVisible()&&await task.evaluate(el=>el===document.activeElement))
    await press('k')
    await p.waitForSelector('#allLog:visible')
    run.booking=await p.locator('#allLog [data-time]').filter({hasText:/East exit booked/i})
      .evaluateAll(rows=>rows.map(el=>({time:el.dataset.stamp,text:el.innerText})))
    assert.deepEqual(run.booking.map(r=>r.time),['06:55'])
    await capture('watch')
    await press('Escape')
    assert.deepEqual(await controls(),run.before)
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),raw)
    console.log(name,run.receipt)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
