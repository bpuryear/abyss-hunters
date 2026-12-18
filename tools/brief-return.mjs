import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey} from '../captain-save.js'
const out=process.env.OUT||'results/brief-return',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=x=>createHash('sha256').update(x).digest('hex')
const prior=process.argv.includes('--prior')
const baseline=process.argv.includes('--baseline')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={prior,baseline,sha256:hash(body),runs:[],errors:[],passed:false,browser:browser.version()}
await mkdir(out,{recursive:true})
// #102. Read Battle orders without spending the seven-second decision window.
const incoming=(await readFile('docs/evidence/incoming-watch/close.json','utf8')).trim()
const impact=(await readFile('docs/evidence/withdrawal-credit/wolf-out-end.json','utf8')).trim()
const resume='#panel [data-act=resumeBriefing]'
async function check(width,height,scale){
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:incoming},{name:'options',value:JSON.stringify({scale,muted:true})}]}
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
  for(const mode of ['paused','running','fast','hidden','impact']){
    const raw=mode==='impact'?impact:incoming
    const time=mode==='impact'?'02:53':'02:27'
    if(mode==='impact')await p.evaluate(([k,v])=>localStorage.setItem(k,v),[captainKey,raw])
    if(mode!=='paused')await p.reload()
    await use('#continueCareer')
    if(mode==='fast'||mode==='hidden'){
      await p.keyboard.press('t')
      await p.keyboard.press('t')
    }
    if(mode!=='paused'&&mode!=='impact')await use(pause)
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
    assert.equal(row.held,time)
    row.resume=await p.isVisible(resume)?await p.innerText(resume):null
    assert.ok(await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth&&el.scrollHeight<=el.clientHeight))
    assert.equal(await p.evaluate(()=>document.activeElement.id),'panelTitle')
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
    assert.equal(row.paused,mode==='paused'||mode==='hidden'||mode==='impact')
    assert.equal(row.clock,row.paused?time:mode==='fast'?'02:31':'02:28')
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
    if(!baseline&&!prior){
      assert.equal(row.resume,row.paused?'Resume at '+(mode==='hidden'?4:1)+'×':null)
      if(row.paused){
        await use('#patrolDesk [data-act=brief]')
        if(width===1920){
          for(let n=0;n<12&&!await p.locator(resume+':focus').count();n++)await p.keyboard.press('Tab')
          assert.ok(await p.locator(resume+':focus').count())
          await p.keyboard.press('Enter')
        }else await use(resume)
        assert.ok(!await p.isVisible('#panel')&&!await p.isVisible('#patrolDesk'))
        assert.ok(await p.isVisible(pause+':focus')&&!await p.isVisible(pause+'.active'))
        await p.clock.fastForward(1000)
        row.resumed=await p.innerText('#clock')
        assert.equal(row.resumed,mode==='impact'?'02:54':mode==='hidden'?'02:31':'02:28')
        await p.keyboard.press('Space')
        assert.ok(await p.isVisible(pause+'.active'))
        await p.clock.fastForward(1000)
        assert.equal(await p.innerText('#clock'),row.resumed)
        assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
      }
    }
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
