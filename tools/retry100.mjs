import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const out=resolve(process.env.OUT||'/tmp/retry100')
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),cases:[],errors:[]}
try{
 for(const width of [1280,1024]){
  const height=width===1280?720:600
  const p=await browser.newPage({viewport:{width,height}})
  const name=String(width)
  const raw=await readFile('docs/evidence/core97/wait.txt','utf8')
  await p.addInitScript(data=>localStorage.setItem('abyss.single.1',data),raw)
  p.on('pageerror',e=>summary.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto('http://localhost/play')
  await p.locator('[data-act=continueBattle]').click()
  await p.locator('[data-act=nextEvent]:visible').click()
  const slider=p.locator('#reviewTime')
  await slider.waitFor()
  await p.evaluate(()=>document.fonts.ready)
  const retry=p.locator('#retryMoment')
  await retry.waitFor()
  assert.equal(await slider.inputValue(),'1176')
  assert.ok(await retry.isDisabled())
  await p.click('#waitJump')
  assert.equal(await slider.inputValue(),'978')
  assert.ok(await retry.isEnabled())
  const selection=await retry.evaluate(button=>{
    const panel=button.closest('dialog'),r=button.getBoundingClientRect()
    return {label:button.innerText,visible:button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),
      overflow:[panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight]}
  })
  await p.screenshot({path:resolve(out,name+'-selection.png')})
  assert.ok(selection.visible&&selection.overflow.every(n=>n<=1),JSON.stringify(selection))
  await retry.click()
  await slider.waitFor({state:'hidden'})
  async function capture(label){
    const data=await p.evaluate(()=>({
      pair:document.querySelector('[data-act=pair]').getAttribute('aria-pressed'),
      clock:document.querySelector('#clock').innerText,
      hint:document.querySelector('#hintText').innerText,
      paused:!!document.querySelector('[data-act=pause].active'),
      chart:!document.querySelector('#game').classList.contains('exterior')
    }))
    data.saveUnchanged=await p.evaluate(original=>localStorage.getItem('abyss.single.1')===original,raw)
    console.log(name,label,data)
    summary.cases.push({width,label,...data,...(label==='retry'?{selection}:{})})
    await p.screenshot({path:resolve(out,name+'-'+label+'.png')})
    assert.ok(data.paused&&data.chart&&data.saveUnchanged)
    return data
  }
  const branch=await capture('retry')
  assert.equal(branch.pair,'true')
  assert.match(branch.clock,/^16:18 /)
  assert.match(branch.hint,/Retry from 16:18/i)
  await p.locator('[data-act=nextEvent]:visible').click()
  await p.waitForFunction(()=>document.querySelector('[data-act=pause].active')&&
    !document.querySelector('#clock').innerText.startsWith('16:18'))
  const next=await capture('next')
  assert.ok(next.clock.slice(0,5)>'16:18'&&next.clock.slice(0,5)<'19:36')
  await p.close()
 }
 assert.deepEqual(summary.errors,[])
 console.log('PASS')
}finally{
 await browser.close()
 await writeFile(resolve(out,'review.json'),JSON.stringify(summary,null,2)+'\n')
}
