import {chromium} from 'playwright-core'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const out=resolve(process.env.OUT||'/tmp/dutyviews101')
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const report={sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),views:[],errors:[]}
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+start+120000))
  async function click(selector){
    const el=p.locator(selector+':visible').last()
    const {x,y}=await el.evaluate(b=>{
      b.scrollIntoView({block:'nearest'})
      const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
      if(b.disabled||!b.contains(document.elementFromPoint(x,y)))throw Error('Covered or disabled '+b.innerText)
      return {x,y}
    })
    await p.mouse.click(x,y)
    await p.clock.fastForward(60)
  }
  async function capture(name,selector){
    const el=p.locator(selector)
    assert.ok(await el.isVisible(),selector+' hidden')
    const data={name,text:await el.innerText(),clock:await p.innerText('#clock'),paused:await p.isVisible('[data-act=pause].active')}
    report.views.push(data)
    console.log(data)
    await p.screenshot({path:resolve(out,name+'.jpg'),type:'jpeg',quality:87})
    assert.ok(data.paused)
    return data.text
  }
  for(const selector of ['[data-act=planner]','[data-size=crossing]','[data-duty=sealed]','[data-helm=auto]','[data-route=outer]','[data-act=launchPlan]'])await click(selector)
  assert.equal(await p.inputValue('#speed'),'16')
  await click('[data-act=brief]')
  const first=await capture('initial','#panel')
  assert.match(first,/Sealed orders/i)
  assert.match(first,/01:00/)
  assert.match(first,/900 m/)
  await click('#panel [data-act=close]')
  for(let n=0;n<10&&!(await p.innerText('#clock')).startsWith('01:00');n++){
    await click('[data-act=nextEvent]')
    for(let j=0;j<12&&!await p.isVisible('[data-act=pause].active');j++)await p.clock.fastForward(1000)
  }
  assert.match(await p.innerText('#clock'),/^01:00/)
  await click('[data-act=brief]')
  const brief=await capture('revised','#panel')
  const order=brief.match(/(?:Recall|Relief) · (?:Beyond|Within) 900 m at 03:00 · \d+ m from start/i)?.[0]
  assert.ok(order,brief)
  await click('#panel [data-act=close]')
  await click('[data-act=external]')
  await p.waitForSelector('#sea:visible')
  await p.clock.fastForward(100)
  const exterior=await capture('exterior','#liveLeg p')
  await click('[data-act=chart]')
  assert.ok(await p.isHidden('#sea'))
  const chart=await capture('chart','#objective')
  assert.ok(exterior.includes(order),exterior)
  assert.equal(chart,order)
  assert.deepEqual(report.errors,[])
  console.log('PASS')
}finally{
  await writeFile(resolve(out,'review.json'),JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
