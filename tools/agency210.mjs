// node tools/agency210.mjs. Set OUT for screenshots and a JSON report.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT
if(out)await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const log={sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
async function play(viewport){
  const p=await browser.newPage({viewport})
  const run={viewport,steps:[]}
  log.runs.push(run)
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=()=>p.clock.fastForward(250)
  async function press(key){
    await p.keyboard.press(key)
    await tick()
  }
  async function click(selector,x=.5,y=.5){
    const el=p.locator(selector+':visible')
    const r=await el.boundingBox({timeout:3000})
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=viewport.width+1&&r.y+r.height<=viewport.height+1,selector)
    const point={x:r.x+x*r.width,y:r.y+y*r.height}
    assert.ok(await el.evaluate((node,{x,y})=>node.contains(document.elementFromPoint(x,y)),point),selector)
    await p.mouse.click(point.x,point.y)
    await p.mouse.move(1,1)
    await tick()
  }
  async function capture(name){
    if(out)await p.screenshot({path:out+'/'+name+'-'+viewport.width+'.jpg',quality:70})
  }
  await click('[data-act=ocean]')
  await p.waitForSelector('#sea:visible')
  if(!await p.isVisible('[data-act=pause].active'))await press('Space')
  await press('v')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  assert.ok(await p.isVisible('#map'))
  if(!await p.isVisible('#headingControls'))await press('h')

  const clock=await p.innerText('#clock')
  const orders=()=>p.evaluate(()=>['heading','speed','depth'].map(id=>Number(document.getElementById(id).value)))
  const expected=await orders()
  const lastButton='button[aria-label="Increase depth"]'
  async function check(step,dialog=false){
    const current=await p.evaluate(()=>{
      const el=document.activeElement
      return {clock:document.querySelector('#clock').innerText,mode:document.querySelector('#helmMode').textContent,
        paused:!!document.querySelector('[data-act=pause].active'),dialog:!!document.querySelector('#panel[open]'),
        focus:el.getAttribute('aria-label')||el.dataset.act||el.id||el.tagName}
    })
    current.orders=await orders()
    run.steps.push({step,...current})
    assert.equal(current.clock,clock,step)
    assert.ok(current.paused,step)
    assert.match(current.mode,/manual helm/i,step)
    assert.deepEqual(current.orders,expected,step)
    assert.equal(current.dialog,dialog,step)
    if(dialog)assert.ok(await p.isVisible('#panel[open] h2:focus'),step)
  }
  await check('departure')
  for(const [index,label,delta] of [[0,'Increase heading',1],[1,'Decrease speed',-1],[2,'Increase depth',1]]){
    await click('button[aria-label="'+label+'"]')
    expected[index]+=delta
    await check(label)
    assert.equal(run.steps.at(-1).focus,label)
  }
  async function compare(current,alternate){
    await press('q')
    await check('Compare from '+current,true)
    const review=p.locator('#panel[open] #passageReview')
    assert.equal(await review.locator('[data-act=close]').innerText(),'Keep '+current+' exit')
    assert.equal(await review.locator('[data-act=confirmPassage]').innerText(),'Select '+alternate+' exit')
  }
  await compare('East','West')
  await capture('compare')
  for(const key of ['Enter','Space']){
    await press(key)
    await check(key+' on title',true)
  }
  await press('Escape')
  await check('cancel comparison')
  assert.ok(await p.isVisible(lastButton+':focus'))
  await compare('East','West')
  await click('#passageReview [data-act=confirmPassage]')
  await check('select West')
  assert.ok(await p.isVisible(lastButton+':focus'))
  await compare('West','East')
  await click('#passageReview [data-act=close]')
  await check('keep West')
  const measure='[data-act=measure]'
  await click(measure)
  assert.ok(await p.isVisible(measure+':focus'))
  assert.equal(await p.getAttribute(measure,'aria-pressed'),'true')
  await click('#map',.32,.60)
  await check('first chart point')
  await click('#map',.58,.48)
  await check('second chart point')
  assert.ok(await p.isVisible('#measureLength'))
  run.distance=await p.innerText('#measureLength')
  assert.match(run.distance,/\d+(?:[.,]\d+)?\s*(?:km|m)\b/i)
  await capture('measurement')
  await press('Escape')
  assert.equal(await p.getAttribute(measure,'aria-pressed'),'false')
  assert.equal(await p.innerText('#measureLength'),run.distance)
  await click('[data-act=clearMeasure]')
  assert.ok(await p.isHidden('#measureLength'))
  await check('clear measurement')
  await compare('West','East')
  await press('Escape')
  await check('return to chart')
  await p.context().close()
}
try{
  for(const viewport of [{width:1152,height:720},{width:1440,height:900}])await play(viewport)
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  const json=JSON.stringify(log,null,2)+'\n'
  if(out)await writeFile(out+'/report.json',json)
  console.log(json)
}
