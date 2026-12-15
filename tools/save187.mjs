// Compare with BUILD=../Abyss-0.186.0.html. Override OUT or CHROME as needed.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BUILD?.endsWith('Abyss-0.186.0.html')??false
const out=process.env.OUT||'docs/evidence/core187/'+(baseline?'before':'play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viewport={width:1440,height:900}
const log={viewport,baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[]}
try{
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector){
    const r=await p.locator(selector+':visible').boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=viewport.width+1&&r.y+r.height<=viewport.height+1,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(1,1)
    await tick(150)
  }
  await click('[data-act=ocean]')
  await p.waitForSelector('#sea:visible')
  if(!await p.isVisible('[data-act=pause].active'))await p.keyboard.press('Space')
  await tick(150)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))

  await p.keyboard.press('v')
  const map=p.locator('#map'),measure='[data-act=measure]',clear='[data-act=clearMeasure]'
  async function record(name){
    await tick(200)
    const state=log[name]={
      paused:await p.isVisible('[data-act=pause].active'),
      clock:await p.innerText('#clock'),
      mode:await p.textContent('#helmMode'),
      orders:{heading:await p.inputValue('#heading'),depth:await p.inputValue('#depth'),speed:await p.inputValue('#speed')},
      review:await p.isVisible('#detourPreview'),
      length:await p.isVisible('#measureLength')?await p.innerText('#measureLength'):'',
      button:await p.innerText(measure),
      active:await p.getAttribute(measure,'aria-pressed'),
      clear:await p.isVisible(clear)
    }
    assert.ok(state.paused&&await map.isVisible()&&!await p.isVisible('#game.exterior'),name)
    assert.ok(!state.review&&!await p.isVisible('#panel[open]'),name)
    assert.equal(state.clock,log.initial.clock,name)
    assert.equal(state.mode,log.initial.mode,name)
    assert.deepEqual(state.orders,log.initial.orders,name)
  }
  async function point(x,y){
    const r=await map.boundingBox()
    const pos={x:r.x+x*r.width,y:r.y+y*r.height}
    assert.ok(await map.evaluate((el,{x,y})=>document.elementFromPoint(x,y)===el,pos))
    await p.mouse.click(pos.x,pos.y)
    await p.mouse.move(1,1)
    await tick(150)
  }
  async function saveAndResume(name,replace){
    await click('[data-act=menu]')
    await click('[data-act=saveBattle]')
    if(replace)await click('[data-act=replaceBattle]')
    await p.locator('#panel[open] h2').filter({hasText:'Battle saved'}).waitFor({timeout:5000})
    await p.reload()
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await click('[data-act=continueBattle]')
    await record(name)
    await p.screenshot({path:out+'/'+name+'.jpg',quality:82})
    assert.equal(log[name].active,'false')
    assert.equal(log[name].button,log.initial.button)
  }
  await record('initial')
  await click(measure)
  await point(.32,.60)
  await point(.58,.48)
  await record('completed')
  assert.match(log.completed.length,/\d+(?:[.,]\d+)?\s*(?:km|m)\b/i)
  await point(.41,.54)
  await record('replacement')
  assert.equal(log.replacement.active,'true')
  assert.match(log.replacement.length,/choose end/i)
  await saveAndResume('restored',false)
  assert.equal(log.restored.length,baseline?'':log.completed.length)
  assert.equal(log.restored.clear,!baseline)
  if(!baseline)await click(clear)
  await record('cleared')
  assert.equal(log.cleared.length,'')
  await saveAndResume('resaved',true)
  assert.equal(log.resaved.length,'')
  assert.equal(log.resaved.clear,false)
  if(!baseline){
    await click(measure)
    await point(.32,.60)
    await point(.58,.48)
    await record('newLine')
    assert.equal(log.newLine.length,log.completed.length)
    await p.evaluate(()=>{
      const set=Storage.prototype.setItem
      window.quotaFailures=0
      Storage.prototype.setItem=function(key,value){
        if(this===localStorage&&key==='abyss.single.1.inspection'){
          window.quotaFailures++
          throw new DOMException('Chart quota exceeded','QuotaExceededError')
        }
        return set.call(this,key,value)
      }
    })
    await click('[data-act=menu]')
    await click('[data-act=quit]')
    await click('[data-act=leaveBattle]')
    await click('[data-act=replaceBattle]')
    await p.locator('#panel[open] h2').filter({hasText:'Battle saved'}).waitFor({timeout:5000})
    log.quota={failures:await p.evaluate(()=>window.quotaFailures),dialog:await p.innerText('#panel')}
    assert.ok(log.quota.failures>0)
    assert.match(log.quota.dialog,/Chart changes could not be saved/i)
    assert.equal(await p.textContent('#panel [data-act=close]:visible'),'Resume')
    assert.equal(await p.textContent('#panel [data-act=home]:visible'),'Leave without chart changes')
    await p.screenshot({path:out+'/quota.jpg',quality:82})
    await click('#panel [data-act=home]')
    log.quota.title=await p.isVisible('#home [data-act=continueBattle]')
    assert.ok(log.quota.title&&!await p.isVisible('#panel[open]'))
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
