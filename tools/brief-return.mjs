import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey} from '../captain-save.js'
const out=process.env.OUT||'results/brief-return',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=x=>createHash('sha256').update(x).digest('hex')
const baseline=process.argv.includes('--baseline')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,sha256:hash(body),runs:[],errors:[],passed:false,browser:browser.version()}
await mkdir(out,{recursive:true})
// #102. Read Battle orders without spending the seven-second decision window.
const raw=(await readFile('docs/evidence/incoming-watch/close.json','utf8')).trim()
async function check(width,height,scale){
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  async function use(q){
    const el=p.locator(q+':visible')
    if(width===1920)return el.press('Enter')
    const {x,y,width:w,height:h}=await el.boundingBox()
    await p.mouse.click(x+w/2,y+h/2)
  }
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  const pause='[data-act=pause]',close='#panel [data-act=close]'
  for(const mode of ['paused','running','fast','hidden']){
    if(mode!=='paused')await p.reload()
    await use('#continueCareer')
    if(mode==='fast'||mode==='hidden'){
      await p.keyboard.press('t')
      await p.keyboard.press('t')
    }
    if(mode!=='paused')await use(pause)
    await use('#patrolTaskNow')
    await use('#patrolDesk [data-act=brief]')
    const row={width,height,scale,mode,initial:await p.innerText(close)}
    report.runs.push(row)
    if(mode==='hidden'){
      // Simulate the browser visibility event without moving physical windows.
      await p.evaluate(()=>{
        Object.defineProperty(document,'hidden',{configurable:true,value:true})
        document.dispatchEvent(new Event('visibilitychange'))
        delete document.hidden
        document.dispatchEvent(new Event('visibilitychange'))
      })
    }
    await p.clock.fastForward(2000)
    row.label=await p.innerText(close)
    row.held=await p.innerText('#clock')
    assert.equal(row.held,'02:27')
    await p.screenshot({path:out+'/'+width+'-'+mode+'.jpg',quality:89})
    if(mode==='running')await p.keyboard.press('Escape')
    else await use(close)
    row.focus=await p.evaluate(()=>document.activeElement.dataset.act)
    row.destination=await p.innerText('#deskTitle')
    row.paused=await p.isVisible(pause+'.active')
    await p.clock.fastForward(1000)
    row.clock=await p.innerText('#clock')
    console.log(row)
    assert.equal(row.focus,'brief')
    assert.equal(row.destination,'Orders')
    assert.equal(row.paused,mode==='paused'||mode==='hidden')
    assert.equal(row.clock,row.paused?'02:27':mode==='fast'?'02:31':'02:28')
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
    if(!baseline){
      assert.equal(row.label,'Back to Orders · '+(row.paused?'Stay paused':mode==='fast'?'Resume at 4×':'Resume at 1×'))
      if(mode==='hidden')assert.match(row.initial,/Resume at 4×/)
    }
  }
  await p.close()
}
try{
  await check(1440,900,120)
  await check(1920,1080,150)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
