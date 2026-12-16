// Run from project root with node tools/inspect32.mjs. Optional BUILD and OUT.
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/inspect32')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const width=1280,height=720
  for(const scale of [100,120]){
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
  const errors=[]
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  const action=name=>p.locator('[data-act="'+name+'"]:visible').last()
  const click=name=>action(name).click()
  const clock=async()=> (await p.innerText('#clock')).slice(0,5)
  const capture=async name=>{
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.screenshot({path:resolve(out,name+'-'+scale+'.png')})
  }
  const pausedChart=async target=>{
    await p.waitForSelector('[data-act=pause].active')
    assert.ok(await p.isVisible('#map')&&await p.isHidden('#sea'),'Expected chart')
    assert.equal(await clock(),target)
  }
  const advance=async target=>{
    for(let i=0;i<8&&await clock()<target;i++){
      const before=await clock()
      await click('nextEvent')
      await p.waitForSelector('[data-act=pause].active')
      assert.ok(await clock()>before,'Next event stalled')
    }
    await pausedChart(target)
  }
  await p.goto(url)
  if(scale!==100){
    await click('settings')
    await p.selectOption('#scale',String(scale))
    await click('close')
  }
  if(await p.isVisible('#newPatrol')){
    if(!await p.isVisible('#training'))await p.click('#newPatrol')
    await p.click('#training')
  }
  await action('single').waitFor()
  await click('single')
  await p.waitForSelector('#sea:visible')
  await click('pause')
  await click('chart')
  await advance('01:15')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const dock=p.locator('#hullDock'),roll=p.locator('aside')
  const diagram=p.locator('#cutaway svg')
  const original=await p.locator('#cutaway').elementHandle()
  async function checkDock(){
    await dock.locator('button #cutaway svg').waitFor()
    assert.ok(await original.evaluate(node=>node===document.querySelector('#cutaway')))
    const box=await diagram.boundingBox()
    const edge=await p.locator('#watchLine').boundingBox()
    assert.ok(box.width>0&&box.height>0&&box.x>=0&&box.x+box.width<=width+0.5&&box.y>=0&&box.y+box.height<=edge.y+0.5,'Diagram clipped')
    assert.ok(await diagram.evaluate(el=>{
      const b=el.getBoundingClientRect()
      return el.closest('button')===document.elementFromPoint(b.x+b.width/2,b.bottom-2)?.closest('button')
    }),'Diagram covered')
    return box
  }
  const box=await checkDock()
  await capture('chart')
  const scroll=await roll.evaluate(el=>{
    const before=el.scrollTop
    el.scrollTop=el.scrollHeight
    return {before,after:el.scrollTop}
  })
  assert.ok(scroll.after>scroll.before,'Orders did not scroll')
  assert.deepEqual(await checkDock(),box,'Scroll moved diagram')
  await capture('scrolled')
  await dock.locator('[data-act=inspectHullDamage]').click()
  await p.waitForSelector('#damageSheet[data-deck=main][data-ready=true]')
  await capture('main')
  await click('close')
  await pausedChart('01:15')
  await click('fold')
  assert.ok(await dock.isHidden()&&await diagram.isHidden(),'Fold failed')
  await click('fold')
  assert.deepEqual(await checkDock(),box,'Unfold changed diagram')
  await p.keyboard.press('v')
  await p.waitForSelector('#sea:visible')
  assert.ok(await dock.isHidden())
  assert.ok(await original.evaluate(node=>node===document.querySelector('#stage #battle #cutaway')))
  assert.ok(await diagram.isVisible())
  await capture('external')
  assert.ok(await diagram.evaluate(el=>{
    const box=el.getBoundingClientRect(),panel=el.closest('#battle').getBoundingClientRect()
    return box.top>=panel.top&&box.bottom<=panel.bottom
  }),'Exterior diagram clipped')
  await p.keyboard.press('v')
  await pausedChart('01:15')
  assert.deepEqual(await checkDock(),box,'View change moved diagram')
  assert.deepEqual(errors,[])
  console.log('PASS',scale+'%',{scroll,box})
  await p.close()
  }
}finally{await browser.close()}
