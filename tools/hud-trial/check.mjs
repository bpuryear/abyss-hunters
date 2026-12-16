import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {plan} from './plan.mjs'
const out=process.env.OUT||'results/hud-trial'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
try{
  const p=await browser.newPage({viewport:{width:1440,height:900}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,160))})
  p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,125))})
  const url='http://localhost/trial'
  const body=await readFile(out+'/Watchkeeping.html')
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto(url)
  await p.evaluate(()=>{localStorage.setItem('abyss.single.1','sentinel')})
  const slot=Number(process.env.SLOT||1)
  await p.selectOption('#slot',String(slot))
  await p.click('#setup button')
  for(const [i,step] of plan(slot).entries()){
    console.log(i,step)
    const begin=p.getByRole('button',{name:'Begin',exact:true})
    await begin.waitFor({timeout:35000})
    await begin.click()
    const game=p.frameLocator('iframe')
    const press=key=>p.keyboard.press(key)
    if(step.task==='look'){
      await p.waitForTimeout(1200)
      await p.screenshot({path:out+'/'+slot+'-'+i+'.jpg',quality:88})
    }else if(step.task==='history'){
      await press('k')
      await game.locator('#watchHistory').waitFor({timeout:4000})
      await press('/')
      await game.locator('#reportSearch').fill('00:12')
      await press('Enter')
      await p.waitForTimeout(250)
      await press('Escape')
      await press('Escape')
    }else if(step.task==='decline'){
      await press('q')
      await game.locator('#passageReview').waitFor({timeout:4000})
      await p.waitForTimeout(250)
      await press('Escape')
    }else await press('F8')
    if(['look','speed'].includes(step.task)){
      await p.waitForSelector('#stage input',{timeout:8000})
      for(const field of await p.locator('#stage input').all())await field.fill('AUTOMATED CHECK')
      await p.click('#stage form button')
    }
  }
  const download=p.waitForEvent('download')
  await p.getByRole('button',{name:'Download responses'}).click()
  const file=await download
  await file.saveAs(out+'/qa-'+slot+'.json')
  const result=JSON.parse(await readFile(await file.path()))
  assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),'sentinel')
  assert.deepEqual(errors,[])
  assert.equal(result.invalid,undefined)
  assert.equal(result.results.length,8)
  for(const r of result.results){
    console.log(r.task,r.reason,r.before.clock,r.after.clock,r.exposureMs)
    assert.ok(r.unchanged)
    assert.ok(r.answers?.every(x=>x==='AUTOMATED CHECK')??true)
    if(r.task==='look'){
      assert.ok(r.exposureMs>=4950&&r.exposureMs<5300)
      assert.equal(r.before.paused,!r.running)
      assert.equal(r.after.clock!==r.before.clock,r.running)
    }else{
      assert.equal(r.reason,r.task==='speed'?'answer':'returned')
      assert.deepEqual(r.after,r.before)
      if(r.task==='history')assert.ok(r.events.some(e=>e.action==='sample'))
      if(r.task==='decline')assert.ok(r.events.some(e=>e.action==='opened'))
    }
  }
  // A resized exposure must never enter the valid results pool.
  await p.reload()
  await p.click('#setup button')
  await p.getByRole('button',{name:'Begin',exact:true}).click()
  await p.setViewportSize({width:1280,height:720})
  await p.getByText('Session interrupted',{exact:true}).waitFor()
  const interrupted=p.waitForEvent('download')
  await p.getByRole('button',{name:'Download responses'}).click()
  const rejected=JSON.parse(await readFile(await (await interrupted).path()))
  assert.ok(rejected.invalid)
  assert.deepEqual(rejected.results,[])
  assert.deepEqual(errors,[])
}finally{await browser.close()}
