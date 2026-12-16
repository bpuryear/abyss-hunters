// BEFORE=1 BUILD=previous.html OUT=results/backup-before node tools/backup-browser.mjs
// node tools/backup-browser.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BEFORE==='1'
const out=process.env.OUT||'results/backup-recovery'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viewport={width:1440,height:900}
const log={viewport,baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[]}
try{
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto('http://localhost/play')
  p.setDefaultTimeout(15000)
  await p.evaluate(()=>localStorage.setItem('abyss.single.1','[99,7,0,[[0,"ocean204-2",0,"manual"]],847703655]'))
  await p.reload()
  const tick=()=>p.waitForTimeout(60)
  async function click(selector){
    console.log(selector)
    const r=await p.locator(selector+':visible').boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=viewport.width+1&&r.y+r.height<=viewport.height+1,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(1,1)
    await tick(150)
  }
  await click('[data-act=continueBattle]')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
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
  await p.keyboard.press('Escape')
  await tick(150)
  await p.keyboard.press('i')
  await tick(150)
  await click('[data-inspect=G2]')
  await click('[data-act=frameCivilian]')
  await saveAndResume('restored',true)
  const key='abyss.single.1'
  const raw=await p.evaluate(k=>localStorage.getItem(k),key)
  log.hint=await p.innerText('#hintText')
  assert.match(log.hint,/Bergen/i)
  await click(clear)
  await p.locator('#speed').press('ArrowRight')
  await tick(150)
  log.changed=await p.inputValue('#speed')
  assert.notEqual(log.changed,log.initial.orders.speed)
  await click('[data-act=menu]')
  await click('[data-act=saveBattle]')
  await click('[data-act=replaceBattle]')
  await p.locator('#panel[open] h2').filter({hasText:'Battle saved'}).waitFor({timeout:5000})
  const pair=await p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'.backup')],key)
  assert.equal(pair[1],raw)
  assert.notEqual(pair[0],raw)
  assert.equal(JSON.parse(pair[0])[2],JSON.parse(raw)[2])
  log.inputs=pair.map(entry=>JSON.parse(entry)[3])
  await p.evaluate(k=>localStorage.setItem(k,'damaged'),key)
  await p.reload()
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  assert.match(await p.innerText('[data-act=continueBattle]'),/Recover/)
  await click('[data-act=continueBattle]')
  await record('recovered')
  log.recovered.hint=await p.innerText('#hintText')
  await p.screenshot({path:out+'/recovered.jpg',quality:85})
  assert.equal(log.recovered.length,baseline?'':log.completed.length)
  await p.keyboard.press('v')
  await tick(200)
  log.watch=await p.innerText('#watch')
  if(!baseline)assert.match(log.watch,/Bergen/i)
  await p.screenshot({path:out+'/camera.jpg',quality:85})
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
