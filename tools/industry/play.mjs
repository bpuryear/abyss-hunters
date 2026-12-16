const polar=process.argv.includes('--ice'),coast=polar||process.argv.includes('--strait')
// Offline, normal RAF timing. Use the same HUD and inputs as the player.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const out=process.env.OUT||'results/'+(polar?'ice':coast?'strait':'industry')+'/play'
const game=process.env.BUILD||'results/'+(polar?'ice':coast?'strait':'industry')+'/Offshore.html',body=await readFile(game)
const hash=b=>createHash('sha256').update(b).digest('hex')
const viewport={width:960,height:640},url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const page=await browser.newPage({viewport})
page.setDefaultTimeout(90000)
const report={game,bytes:body.length,sha256:hash(body),viewport,browser:browser.version(),captures:[],errors:[]}
const save=()=>writeFile(out+'/results.json',JSON.stringify(report,null,2)+'\n')
page.on('pageerror',e=>report.errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text().slice(0,1000))})
await page.route('**/*',r=>{
  if(r.request().url()===url)return r.fulfill({body,contentType:'text/html'})
  report.errors.push('Unexpected request '+r.request().url().slice(0,200))
  return r.abort()
})
const click=id=>page.locator('#'+id).click()
const press=k=>page.keyboard.press(k)
const hud=()=>page.locator('#bridge').evaluate(root=>Object.fromEntries(
  ['title','course','mission','read','pace','pause','task'].map(k=>[k,root.querySelector('#'+k).innerText])))
async function shot(name){
  const file=name+'.jpg',state=await hud()
  const bytes=await page.screenshot({path:out+'/'+file,quality:94})
  report.captures.push({file,...state,sha256:hash(bytes)})
  console.log(file,state.mission,state.read)
  await save()
}
try{
  const start=Date.now()
  await page.goto(url)
  await page.waitForSelector('body[data-ready]',{state:'attached'})
  report.readyMs=Date.now()-start
  await press('Space')
  const initial=await hud()
  assert.equal(initial.pause,'Resume')
  assert.equal(initial.title,'Nordlys')
  await shot('start')
  await page.keyboard.press('w',{delay:300})
  assert.deepEqual(await hud(),initial)
  await press('2')
  assert.equal((await hud()).title,polar?'Rime':coast?'Sundby':'Atlas')
  await shot('crane')
  await press('h')
  assert.ok(await page.locator('#bridge').isHidden())
  await shot('clear')
  await press('Escape')
  assert.ok(await page.locator('#bridge').isVisible())
  await press('0')
  await press('Space')
  for(const k of 'wd')await page.keyboard.down(k)
  await page.waitForFunction(startCourse=>{
    const [heading,speed]=document.getElementById('course').innerText.split('·')
    return parseInt(heading)!==startCourse&&parseFloat(speed)>0
  },parseInt(initial.course))
  for(const k of 'wd')await page.keyboard.up(k)
  await press('Space')
  await shot('manual')
  await click('restart')
  for(let i=0;i<3;i++)await click('pace')
  assert.equal((await hud()).pace,'8×')
  report.legWallMs=[]
  for(const ship of polar?['Berg','Rime','Nansen Fjord','Floe','Snowcap']:coast?['Lyra','Sundby','Bris','Varde']:['Havlys','Atlas','Valen','Heimdal']){
    assert.ok((await hud()).mission.toLowerCase().includes(ship.toLowerCase()))
    assert.ok(await page.locator('#finish').isDisabled())
    await click('auto')
    const began=Date.now()
    await page.waitForSelector('#finish:enabled')
    report.legWallMs.push(Date.now()-began)
    assert.match((await hud()).read,/ready to transfer/i)
    await shot(ship)
    await click('finish')
  }
  await shot('complete')
  assert.match((await hud()).mission,/watch complete/i)
  assert.equal((await hud()).pause,'Resume')
  await click('restart')
  await press('Space')
  assert.deepEqual(await hud(),initial)
  await shot('restarted')
  assert.deepEqual(report.errors,[])
  report.passed=true
}catch(e){
  report.passed=false
  report.failure=e.stack.slice(0,2000)
  await shot('failed').catch(()=>{})
  throw e
}finally{
  await save()
  await browser.close()
}
