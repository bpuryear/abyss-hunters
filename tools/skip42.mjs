// From the repository root: node tools/skip42.mjs
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/skip42')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  p.setDefaultTimeout(60000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
  const url='http://localhost/skip42'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  await p.goto(url)
  const click=a=>p.locator('[data-act='+a+']:visible').last().click()
  const snap=name=>p.screenshot({path:resolve(out,name+'.png')})
  const toggle=p.locator('#convoyStops')
  await click('settings')
  assert.equal(await toggle.isChecked(),true)
  await toggle.uncheck()
  await snap('opt-out')
  await click('close')
  await p.reload()
  await click('settings')
  assert.equal(await toggle.isChecked(),false,'Preference did not survive reload')
  await click('close')
  // Launch and pause on the same tick to fix the starting time.
  await p.locator('[data-act=ocean]:visible').evaluate(b=>{
    b.click()
    const pause=document.querySelector('[data-act=pause]')
    if(!pause.classList.contains('active'))pause.click()
  })
  await p.waitForSelector('#sea:visible')
  await click('chart')
  const clock=async()=>(await p.innerText('#clock')).slice(0,5)
  assert.equal(await clock(),'00:00')
  async function advance(){
    const before=await clock()
    await click('nextEvent')
    await p.waitForFunction(t=>document.querySelector('#reviewTime')||
      (document.querySelector('[data-act=pause].active')&&!document.querySelector('#clock').innerText.startsWith(t)),before)
    console.log('Stopped at',await clock())
  }
  await advance()
  assert.equal(await clock(),'06:15','Expected first non-convoy stop for open ocean seed 1987')
  assert.equal(await p.innerText('[data-act=nextEvent]'),'Next event')
  await click('log')
  const reports=['Bergen reports engine trouble.','Bergen reports engine trouble cleared.']
  const entries=await p.locator('#allLog div').allTextContents()
  console.log(entries)
  for(const report of reports)assert.equal(entries.filter(text=>text===report).length,1,report)
  await snap('watch-log')
  await click('close')
  for(let i=0;i<16&&!await p.isVisible('#reviewTime');i++)await advance()
  await p.waitForSelector('#reviewTime')
  for(const [i,t] of ['02:12','05:33'].entries()){
    const row=p.locator('#reviewLog button').filter({hasText:reports[i]})
    assert.equal(await row.count(),1)
    assert.ok((await row.innerText()).includes(t))
    await row.click()
    assert.ok((await p.innerText('#reviewReadout')).includes(t))
    await snap('review-'+i)
  }
  assert.deepEqual(errors,[])
  console.log('PASS: opt-out survives reload, skips both stops and retains both reports in log and debrief.')
}finally{await browser.close()}
