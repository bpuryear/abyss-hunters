// From repo root. BASE=1 selects 0.108. BUILD, OUT, WIDTH override defaults.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const baseline=process.env.BASE==='1'
const out=resolve(process.env.OUT||(baseline?'/tmp/review109a':'/tmp/review109b'))
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||(baseline?'../Abyss-0.108.0.html':'dist/Abyss.html'))
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
// Crew drill start at 183, reassign Workshop to Stores, advance to one tick before loss.
const raw='[1,1,260,[[0,"plan",0],[179,"support",0],[183,"support",2]],2096110399]'
const width=Number(process.env.WIDTH||1280),height=Math.round(width*9/16)
const report={raw,baseline,width,height,sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),captures:[],errors:[]}
try{
  const p=await browser.newPage({viewport:{width,height}})
  p.setDefaultTimeout(90000)
  await p.addInitScript(data=>localStorage.setItem('abyss.single.1',data),raw)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto('http://localhost/play')
  await p.locator('[data-act=continueBattle]').click()
  await p.locator('[data-act=nextEvent]:visible').click()
  const slider=p.locator('#reviewTime'),retry=p.locator('#retryMoment')
  if(!baseline){
    await p.click('#singleReview summary')
    await p.waitForSelector('#reviewChart svg')
  }
  await slider.waitFor()
  await p.evaluate(()=>document.fonts.ready)
  async function capture(name){
    await p.mouse.move(1,1)
    const data=await p.evaluate(()=>{
      const by=id=>document.getElementById(id)
      const panel=by('panel'),button=by('retryMoment')
      const elements=[...document.querySelectorAll('#panel,#review,#reviewCrew,#toggleRecord,#reviewReadout,.reviewRetry button,#reviewLog')]
      const overflow=elements.filter(el=>{
        if(!el.getClientRects().length)return false
        const r=el.getBoundingClientRect()
        return el.scrollWidth>el.clientWidth+1||el.id!=='reviewLog'&&el.scrollHeight>el.clientHeight+1||
          r.x< -1||r.y< -1||r.right>innerWidth+1||r.bottom>innerHeight+1
      }).map(el=>[el.id||el.innerText,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
      const r=button.getBoundingClientRect()
      return {index:Number(by('reviewTime').value),dialog:panel.innerText,crew:by('reviewCrew')?.innerText,
        overflow,retryVisible:button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
    })
    report.captures.push({name,...data})
    await p.screenshot({quality:86,path:resolve(out,name+'.jpg')})
    console.log(name,data.index,data.overflow)
  }
  assert.equal(await slider.inputValue(),'261')
  assert.ok(await retry.isDisabled())
  await capture('end')
  await slider.fill('199')
  assert.equal(await slider.inputValue(),'199')
  await capture('short')
  if(!baseline){
    const crew=p.locator('#reviewCrew')
    assert.ok(await crew.isVisible())
    assert.match(await crew.innerText(),/Workshop/i)
    assert.match(await crew.innerText(),/1\s*s short/i)
    await p.click('#toggleRecord')
    await capture('mission')
    assert.ok(!await crew.isVisible())
    assert.equal(await slider.inputValue(),'199')
    await p.click('#toggleRecord')
    assert.ok(await crew.isVisible())
    assert.equal(await slider.inputValue(),'199')
    await p.locator('#reviewLog button').filter({hasText:/03:03/}).first().click()
  }else await slider.fill('183')
  assert.equal(await slider.inputValue(),'183')
  await capture('held')
  if(!baseline)assert.equal(await retry.innerText(),'Retry before Stores')
  assert.ok(await retry.isEnabled())
  await retry.click()
  await slider.waitFor({state:'hidden'})
  report.retry=await p.evaluate(raw=>({
    clock:document.querySelector('#clock').innerText,title:document.querySelector('#supportTitle').innerText,
    status:document.querySelector('#supportStatus').innerText,paused:!!document.querySelector('[data-act=pause].active'),
    saveUnchanged:localStorage.getItem('abyss.single.1')===raw
  }),raw)
  await p.screenshot({quality:86,path:resolve(out,'retry.jpg')})
  assert.match(report.retry.clock,/^03:03/)
  assert.match(report.retry.title,/Workshop/i)
  assert.match(report.retry.status,/Held 42s.*Crew 57s/)
  assert.ok(report.retry.paused&&report.retry.saveUnchanged)
  assert.deepEqual(report.captures.flatMap(c=>c.overflow),[])
  assert.ok(report.captures.every(c=>c.retryVisible))
  assert.deepEqual(report.errors,[])
  console.log('PASS')
}finally{
  await writeFile(resolve(out,'review.json'),JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
