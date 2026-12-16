// npm run build && OUT=results/tab-recovery node tools/tab-recovery.mjs
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'

const out=process.env.OUT||'results/tab-recovery'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
const key='abyss.single.1'
// Seed 7, manual Long patrol from tools/backup-browser.mjs.
const rotate=process.argv.includes('--rotate')
const backup=process.argv.includes('--backup')
const late=process.argv.includes('--late')
const journal=late?'[99,7,7199,[[0,"ocean204-2",0,"manual"],[0,"speed",0]],1375070250]':'[99,7,0,[[0,"ocean204-2",0,"manual"]],847703655]'
const saves=backup?[{name:key,value:'damaged'},{name:key+'.backup',value:journal}]:[{name:key,value:journal}]
const viewport={width:late?1152:1280,height:720}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
try{
  // Seed once. Reapplying the fixture on reload would mask accidental writes.
  const context=await browser.newContext({viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:saves}
  ]}})
  const page=await context.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(30000)
  await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const action=name=>page.locator('[data-act='+name+']:visible')
  const speed=page.locator('#speed')
  async function checkPrimary(){
    for(const {name,value} of saves)assert.equal(await page.evaluate(k=>localStorage.getItem(k),name),value,'manual save changed')
  }
  async function readPaused(){
    await page.locator('[data-act=pause].active').waitFor()
    if(!await speed.isVisible()&&await page.isVisible("[data-helm-edit=speed]"))await page.click("[data-helm-edit=speed]")
    await speed.waitFor()
    await checkPrimary()
    return {clock:await page.innerText('#clock'),speed:await speed.inputValue()}
  }

  await page.goto(url)
  await action('continueBattle').click()
  const original=await readPaused()
  await speed.press('ArrowRight')
  const ordered=await readPaused()
  assert.notEqual(ordered.speed,original.speed)
  assert.equal(ordered.clock,original.clock)
  console.log({original,ordered})

  await page.reload()
  if(await page.isVisible('#chooseSave'))await page.click('#chooseSave')
  await action('continueBattle').waitFor()
  await checkPrimary()
  for(const [name,label,order] of [['continueBattle',backup?'Backup':'Manual save',original],['resumeTab','Resume tab',ordered]]){
    const button=action(name)
    assert.equal(await button.innerText(),label+' · '+order.clock.split(' ')[0]+' · '+order.speed+' kn')
    assert.ok(await button.evaluate(b=>b.offsetHeight<=Math.ceil(parseFloat(getComputedStyle(b).lineHeight))))
  }
  await action('resumeTab').focus()
  assert.ok((await page.innerText('#menuRecap')).includes('Speed '+ordered.speed+' kn'))
  await action('resumeTab').hover()
  assert.ok(await page.isVisible('#tabNotice'))
  assert.match(await page.innerText('#tabNotice'),/this tab only/i)
  assert.ok((await page.innerText('#menuRecap')).includes('Speed '+ordered.speed+' kn'))
  await page.screenshot({path:out+'/title.png'})
  await action('resumeTab').click()
  assert.deepEqual(await readPaused(),ordered)
  await page.screenshot({path:out+'/recovered.png'})

  await page.reload()
  if(await page.isVisible('#chooseSave'))await page.click('#chooseSave')
  await action('continueBattle').click()
  assert.deepEqual(await readPaused(),original)
  if(rotate){
    const other=await page.context().newPage()
    await other.route('**/*',r=>r.fulfill({body:'<!doctype html>',contentType:'text/html'}))
    await other.goto(url)
    saves.splice(0,saves.length,
      {name:key+'.backup',value:journal},
      {name:key,value:'[99,7,0,[[0,"ocean204-2",0,"manual"],[0,"speed",8]],1776995618]'})
    await other.evaluate(entries=>{
      for(const {name,value} of entries)localStorage.setItem(name,value)
    },saves)
    await other.close()
  }
  // Reopening the original without changes must preserve the interrupted order.
  await page.reload()
  if(await page.isVisible('#chooseSave'))await page.click('#chooseSave')
  await action('resumeTab').click()
  const restored=await readPaused()
  assert.deepEqual(restored,ordered)
  assert.deepEqual(errors,[])
  const report={sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),
    viewport,backup,rotate,original,ordered,restored,errors,passed:true}
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  console.log('Recovered the paused order and independently loaded the original manual save.')
}finally{
  await browser.close()
}
