// BUILD=/tmp/crossing-before.html OUT=/tmp/crossing-old node tools/training-crossing.mjs --baseline
// OUT=/tmp/crossing-new node tools/training-crossing.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/training-crossing'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,seed:145,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
try{
  for(const [width,height,scale] of [[1440,900,120],[1280,720,100]]){
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const run={width,height,scale}
    report.runs.push(run)
    const shot=name=>p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:90})
    const press=k=>p.keyboard.press(k),panel=p.locator('#panel')
    const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    const check=async exterior=>{
      const data=await p.evaluate(()=>{
        const q=sel=>document.querySelector(sel),clock=q('#clock'),task=q('#patrolTaskNow')
        const range=document.createRange()
        range.selectNodeContents(clock)
        const ink=[...range.getClientRects()]
        const readable=ink.length>0&&ink.every(r=>r.top>=0&&r.bottom<=innerHeight&&r.width>0&&
          clock.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
        return {time:clock.innerText,readable,paused:!!q('[data-act=pause].active'),
          shell:q('#game').classList.contains('patrolShell'),exterior:q('#game').classList.contains('exterior'),
          next:q('#nextChange').innerText,task:task.checkVisibility()?task.innerText:'',hint:q('#hintText').innerText,
          orders:['heading','speed','depth'].map(k=>q('#'+k).value)}
      })
      assert.ok(data.paused&&data.time.startsWith('00:00'))
      assert.equal(data.exterior,exterior)
      if(!baseline)assert.equal(data.next,'West exit · ETA 15:18')
      if(run.entry)assert.deepEqual(data.orders,run.entry.orders)
      return data
    }
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const before=await storage()
    if(baseline&&!await p.isVisible('#training'))await p.locator('#newPatrol').press('Enter')
    await p.locator('#training').press('Enter')
    // Only pin the one seed draw for the public training entry point.
    await p.evaluate(seed=>{
      const next=crypto.getRandomValues.bind(crypto)
      crypto.getRandomValues=values=>{
        if(!(values instanceof Uint32Array)||values.length!==1)return next(values)
        delete crypto.getRandomValues
        values[0]=seed
        return values
      }
    },report.seed)
    await p.locator('[data-act=quickCrossing]').press('Enter')
    await p.waitForSelector('#game [data-act=pause].active')
    run.entry=await check(false)
    console.log(width,run.entry)
    assert.match(run.entry.hint,/Crossing #145/)
    await shot('chart')
    await press('v')
    await p.waitForSelector('#game.exterior')
    run.sea=await check(true)
    await shot('exterior')
    await press('v')
    await p.waitForSelector('#game:not(.exterior)')
    await check(false)
    await press('i')
    const sheet=p.locator('#convoySheet')
    await sheet.waitFor()
    run.traffic=await sheet.locator('[data-inspect] b').allTextContents()
    assert.deepEqual(run.traffic,['Fjord','Bergen','Puffin'])
    assert.match(await sheet.innerText(),/00:00 · Paused/)
    await shot('traffic')
    await press('Escape')
    await panel.waitFor({state:'hidden'})
    await check(false)
    const task=p.locator('#patrolTaskNow'),desk=p.locator('#patrolDesk[data-page=Orders]')
    if(await task.isVisible()){
      await task.click()
      await desk.waitFor({state:'visible'})
      run.orders=await desk.innerText()
      assert.ok(run.orders.includes(run.entry.next))
      assert.match(run.orders,/West exit/i)
      run.overflow=await desk.evaluate(el=>[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
      if(!baseline)assert.deepEqual(run.overflow,[0,0])
      await shot('orders')
      await desk.locator('[data-act=brief]').click()
    }else await p.locator('#game [data-act=brief]:visible').press('Enter')
    await p.waitForSelector('#panel[data-screen=battleOrders]:visible')
    assert.match(await panel.innerText(),/West exit/i)
    await shot('brief')
    await press('Escape')
    await panel.waitFor({state:'hidden'})
    if(await desk.isVisible())await press('Escape')
    await press('Escape')
    await p.waitForSelector('#panel [data-act=saveLoad]:visible')
    await shot('pause')
    await press('Escape')
    await panel.waitFor({state:'hidden'})
    run.returned=await check(false)
    await shot('return')
    assert.deepEqual(await storage(),before)
    run.storageUnchanged=true
    for(const stage of ['entry','sea','returned']){
      const view=run[stage]
      if(!view.readable||!view.shell||!view.task.includes('22:00'))
        report.losses.push(width+' '+stage+': unreadable clock or missing task deadline')
    }
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=!report.losses.length
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
