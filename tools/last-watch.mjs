// #6 #397. Same 76,399-second journal at title, resume and final report.
import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {captainKey} from '../captain-save.js'
import {clock} from '../operations.js'
const out=process.env.OUT||'results/last-watch',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const raw=(await readFile('docs/evidence/faslane-overrun/last.json','utf8')).trim()
const hash=x=>createHash('sha256').update(x).digest('hex')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={sha256:hash(body),journal:hash(raw),browser:browser.version(),runs:[],errors:[],passed:false}
async function run(width,height,scale){
  const row={width,height,scale}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.setDefaultTimeout(120000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const read=()=>p.evaluate(key=>localStorage.getItem(key),captainKey)
  const shot=name=>p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:89})
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  // Time the synchronous Continue handler, excluding pointer travel and painting.
  await p.addInitScript(()=>{
    const proto=CanvasRenderingContext2D.prototype
    const {fillText,setTransform}=proto
    proto.setTransform=function(...args){
      if(this.canvas.id==='map')window.sable=null
      return setTransform.apply(this,args)
    }
    proto.fillText=function(text,x,y,...args){
      if(this.canvas.id==='map'&&text==='SABLE')window.sable={x,y}
      return fillText.call(this,text,x,y,...args)
    }
    let start
    document.addEventListener('click',e=>{
      if(e.target.closest('#continueCareer'))start=performance.now()
    },true)
    window.addEventListener('click',e=>{
      if(e.target.closest('#continueCareer'))window.continueMs=performance.now()-start
    })
  })
  try{
    const start=performance.now()
    await p.goto(url,{timeout:120000})
    await p.waitForSelector('#continueCareer:visible')
    row.titleMs=Math.round(performance.now()-start)
    row.hint=await p.getAttribute('#continueCareer','data-hint')
    console.log(width,'title',row.titleMs,row.hint)
    await p.focus('#continueCareer')
    assert.equal(await p.innerText('#menuHint'),row.hint)
    await shot('title')
    await use('#continueCareer')
    await p.waitForSelector('#map:visible')
    row.continueMs=await p.evaluate(()=>window.continueMs)
    console.log(width,'continue',row.continueMs)
    assert.ok(Number.isFinite(row.continueMs))
    assert.equal(await read(),raw)
    assert.equal(await p.innerText('#clock'),clock(76399))
    assert.ok(await p.isVisible('[data-act=pause].active'))
    assert.ok(await p.isVisible('#helm .helmIdentity'))
    await shot('paused')
    row.sable=await p.evaluate(()=>window.sable)
    if(!process.argv.includes('--baseline')){
      assert.match(row.hint,/Chart and timers paused · East exit selected · 1 VLS round aboard\nReturn deadline · 1 s remaining/)
      assert.ok(row.sable&&Math.abs(row.sable.x-width/2)<100&&Math.abs(row.sable.y-height/2)<100)
    }
    await use('#patrolTaskNow')
    row.task=await p.innerText('#orderDetails')
    assert.match(row.task,process.argv.includes('--baseline')?/1 s remaining/:/Return deadline · 1 s remaining/)
    await shot('task')
    await p.keyboard.press('Escape')
    await use('[data-act=pause]')
    await p.waitForSelector('#newCampaignWar:visible')
    row.panel=await p.innerText('#panel')
    console.log(width,row.panel)
    await shot('end')
    const saved=await read()
    row.saved=hash(saved)
    assert.equal(JSON.parse(saved).journal.length,2)
    assert.equal(JSON.parse(JSON.parse(saved).journal[1].log)[2],76400)
    assert.match(row.panel,/Overdue/)
    assert.match(row.panel,/0 t confirmed/)
    await p.reload({timeout:120000})
    row.finalHint=await p.getAttribute('#continueCareer','data-hint')
    if(!process.argv.includes('--baseline'))assert.match(row.finalHint,/Command lost/)
    await use('#continueCareer')
    await p.waitForSelector('#newCampaignWar:visible')
    assert.equal(await p.innerText('#panel'),row.panel)
    assert.equal(await read(),saved)
    await shot('restored')
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  await run(1440,900,120)
  await run(1920,1080,100)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
