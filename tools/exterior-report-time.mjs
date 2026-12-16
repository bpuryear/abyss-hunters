// OUT=results/report-time node tools/exterior-report-time.mjs
// BUILD=previous.html OUT=results/previous node tools/exterior-report-time.mjs --baseline
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const out=process.env.OUT||'results/report-time'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.argv.includes('--baseline')
const width=Number(process.env.WIDTH||1280),scale=Number(process.env.SCALE||100)
const viewport={width,height:720}
const url='http://localhost/play',key='abyss.single.1'
const fixtures=async version=>JSON.parse(await readFile('docs/evidence/core'+version+'/play/report.json','utf8')).runs
const [regional,busy]=await fixtures(203),[expired]=await fixtures(204)
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,viewport,scale,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
async function check(name,save,now,stamp){
  const page=await browser.newPage({viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:key,value:save}]}
  ]}})
  page.on('pageerror',e=>report.errors.push(e.message))
  await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await page.goto(url)
  await page.click('[data-act=settings]')
  await page.selectOption('#scale',String(scale))
  await page.keyboard.press('Escape')
  await page.click('[data-act=continueBattle]')
  await page.waitForSelector('[data-act=pause].active')
  const controls=()=>page.evaluate(()=>({
    clock:document.querySelector('#clock').innerText,
    paused:!!document.querySelector('[data-act=pause].active'),
    helm:['heading','speed','depth'].map(id=>document.getElementById(id).value),
    rate:document.querySelector('[data-rate].active').dataset.rate
  }))
  const before=await controls()
  assert.equal(before.clock.split(' ')[0],now)
  await page.keyboard.press('v')
  await page.waitForSelector('#game.bridge #report:visible')
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
  const read=()=>page.locator('#report').evaluate(el=>{
    const b=el.getBoundingClientRect(),panel=el.closest('#battle').getBoundingClientRect()
    return {message:el.innerText,stamp:getComputedStyle(el,'::before').content,
      visible:b.top>=panel.top&&b.bottom<=panel.bottom+1&&b.right<=innerWidth&&el.scrollWidth<=el.clientWidth+1,
      hint:document.querySelector('#hintText').innerText}
  })
  const exterior=await read()
  const result={name,before,exterior}
  report.runs.push(result)
  await page.screenshot({path:out+'/'+name+'.jpg',quality:88})
  assert.ok(exterior.visible,JSON.stringify(exterior))
  assert.equal(exterior.stamp,baseline||stamp===now?'none':JSON.stringify('Log '+stamp))
  if(name==='regional')assert.match(exterior.hint,/Report in 11s/)
  await page.keyboard.press('k')
  await page.waitForSelector('#watchHistory:visible')
  const entry=page.locator('#allLog [data-stamp]').filter({hasText:exterior.message})
  result.watchStamp=await entry.first().getAttribute('data-stamp',{timeout:4000})
  assert.equal(result.watchStamp,stamp)
  await entry.first().click()
  assert.equal(Number(await page.inputValue('#logClock')),Number(stamp.slice(0,2))*60+Number(stamp.slice(3)))
  await page.keyboard.press('Escape')
  await page.waitForSelector('#game.bridge #sea:visible')
  assert.deepEqual(await read(),exterior)
  assert.deepEqual(await controls(),before)
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),save)
  console.log(name,now,exterior.stamp,result.watchStamp)
  await page.close()
}
try{
  await check('regional',regional.raw,'02:40','01:59')
  await check('repair',busy.saved,'06:55','06:55')
  await check('expired',expired.saved,'22:03','22:00')
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
