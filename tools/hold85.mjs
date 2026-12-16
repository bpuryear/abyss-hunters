import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const out=resolve(process.env.OUT||'/tmp/hold85')
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const summary={sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),cases:[],errors:[]}
try{
 for(const suffix of ['', 'win']){
  const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  const p=await browser.newPage({viewport:{width,height}})
  const name=suffix||'timeout'
  const raw=await readFile('docs/evidence/core85/checkpoint85'+suffix+'.txt','utf8')
  await p.addInitScript(data=>{
    localStorage.setItem('abyss.single.1',data)
    localStorage.setItem('options',JSON.stringify({scale:120}))
  },raw)
  p.on('pageerror',e=>summary.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto('http://localhost/play')
  await p.locator('[data-act=continueBattle]').click()
  await p.locator('[data-act=nextEvent]:visible').click()
  if(!process.env.BASELINE){
    await p.click('#singleReview summary')
    await p.waitForSelector('#reviewChart svg')
  }
  const slider=p.locator('#reviewTime')
  await slider.waitFor()
  await p.evaluate(()=>document.fonts.ready)
  const result=await p.innerText('#reason')
  const shot=key=>p.screenshot({path:resolve(out,name+'-'+key+'.png')})
  const capture=async key=>{
    const state=await p.evaluate(()=>{
      const panel=document.querySelector('#panel')
      return {selected:document.querySelector('#reviewReadout').innerText,reason:document.querySelector('#reason').innerText,
        index:+document.querySelector('#reviewTime').value,
        overflow:[panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight]}
    })
    console.log(name,key,state)
    summary.cases.push({name,key,width,height,...state})
    await shot(key)
    assert.equal(state.reason,result)
    assert.ok(state.overflow.every(n=>n<=1))
    return state.index
  }
  assert.equal(await capture('final'),suffix?989:1320)
  if(!process.env.BASELINE){
    const play=p.locator('#holdReplay')
    const now=new Date('2026-01-01')
    await p.clock.install({time:now})
    await p.clock.pauseAt(new Date(+now+5000))
    assert.match(await p.innerText('#holdLoss'),/16:16.*8 s/)
    assert.equal(await play.innerText(),'Replay from 16:11')
    await play.click()
    assert.equal(await capture('before'),971)
    assert.ok(await p.locator('#reviewLog').evaluate(log=>{
      const top=log.getBoundingClientRect().top,bottom=top+log.clientHeight
      return [...log.children].every(row=>{
        const r=row.getBoundingClientRect()
        return r.bottom<=top+1||r.top>=bottom-1||(r.top>=top-1&&r.bottom<=bottom+1)
      })
    }),'Partial watch log row')
    await p.clock.runFor(2100)
    await play.click()
    await p.clock.runFor(3000)
    assert.equal(+await slider.inputValue(),973)
    await play.click()
    await p.clock.runFor(3200)
    assert.equal(await capture('reset'),976)
    const log=await p.innerText('#reviewLog')
    assert.match(log,/16:16 +You chose West exit · 8 s lost/)
    if(suffix)assert.match(log,/16:17 +You chose East exit/)
    await play.click()
    await slider.press('End')
    await p.clock.runFor(5500)
    assert.equal(+await slider.inputValue(),suffix?989:1320)
    await play.click()
    await p.keyboard.press('Escape')
    await p.clock.runFor(2500)
    await p.click('#singleReview summary')
    await p.clock.runFor(1500)
    assert.equal(+await slider.inputValue(),971)
  }
  await p.close()
 }
 assert.deepEqual(summary.errors,[])
 console.log('PASS')
}finally{
 await browser.close()
 await writeFile(resolve(out,'review.json'),JSON.stringify(summary,null,2)+'\n')
}
