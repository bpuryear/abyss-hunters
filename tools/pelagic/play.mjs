// Exercise the exported files through their normal controls. No debug flags or remote resources.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'

const root='results/pelagic/',dir=root+(process.env.OUT||'play')+'/'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const hash=data=>createHash('sha256').update(data).digest('hex')
const files=new Map(['Survey.html','Abyss-Survey.html'].map(file=>[file,readFileSync(root+file)]))
const report={browser:browser.version(),passed:false,builds:{},steps:[],errors:[]}
const desktop={width:1440,height:900}
const phone={width:390,height:844}
const ready=frame=>frame.locator('body[data-ready]').waitFor({state:'attached'})
const click=(frame,id)=>frame.locator('#'+id).click()
const text=(frame,id)=>frame.locator('#'+id).innerText()
async function load(file,viewport){
  const page=await browser.newPage({viewport,hasTouch:viewport===phone,acceptDownloads:true})
  page.setDefaultTimeout(75000)
  const body=files.get(file),url='http://localhost/'+file
  report.builds[file]=hash(body)
  page.on('pageerror',error=>report.errors.push(error.message))
  page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await page.route('**/*',r=>{
    if(r.request().url()===url)return r.fulfill({body,contentType:'text/html'})
    report.errors.push('Unexpected network request '+r.request().url().slice(0,140))
    return r.abort()
  })
  await page.goto(url)
  return page
}
async function screenshot(page,name){
  const file=name+'.jpg'
  const data=await page.screenshot({path:dir+file,quality:92})
  report.steps.push({file,viewport:page.viewportSize(),sha256:hash(data)})
  console.log(file)
}
async function roll(){
  const page=await load('Survey.html',desktop)
  await ready(page)
  await click(page,'pause')
  assert.equal(await text(page,'pause'),'Resume')
  assert.equal(await page.locator('#port').isVisible(),false)
  await screenshot(page,'paused')
  await page.mouse.move(700,450)
  await page.mouse.down()
  await page.mouse.move(627,498)
  await page.mouse.up()
  await page.mouse.wheel(0,-650)
  await page.locator('#state',{hasText:'Zoom out'}).waitFor()
  await click(page,'shutter')
  assert.equal(await text(page,'saved'),'0 / 4')
  await screenshot(page,'overzoom')
  await click(page,'reset')
  await page.locator('#state',{hasText:'Ready'}).waitFor()
  await click(page,'sea')
  await page.keyboard.press('Space')
  assert.equal(await text(page,'pause'),'Pause')
  await page.keyboard.press('Space')
  const species=['Minke whale','Basking shark','Ocean sunfish','Atlantic bluefin']
  for(const [i,name] of species.entries()){
    if(i)await click(page,'next')
    assert.equal(await text(page,'name'),name)
    await click(page,'shutter')
    assert.equal(await text(page,'saved'),(i+1)+' / 4')
    if(i===0){
      await click(page,'log')
      assert.equal(await page.locator('#grid img').count(),1)
      await page.locator('#grid .card').first().click()
      assert.equal(await page.locator('#book').isVisible(),false)
      await click(page,'sea')
      await page.keyboard.press('Enter')
      assert.equal(await text(page,'saved'),'1 / 4')
    }
  }
  assert.equal(await text(page,'title'),'Survey complete')
  const pictures=await page.locator('#grid img').evaluateAll(async images=>Promise.all(images.map(async image=>{
    await image.decode()
    return image.alt
  })))
  assert.deepEqual(pictures,species)
  await screenshot(page,'logbook')
  const [download]=await Promise.all([page.waitForEvent('download'),click(page,'save')])
  const file='contact-sheet.jpg'
  await download.saveAs(dir+file)
  const jpeg=readFileSync(dir+file)
  assert.equal(jpeg.readUInt16BE(),0xffd8)
  assert.equal(jpeg.readUInt16BE(jpeg.length-2),0xffd9)
  const size=await page.evaluate(async source=>{
    const image=new Image()
    image.src=source
    await image.decode()
    return [image.naturalWidth,image.naturalHeight]
  },'data:image/jpeg;base64,'+jpeg.toString('base64'))
  assert.deepEqual(size,[2400,1760])
  report.download={file,bytes:jpeg.length,sha256:hash(jpeg),size,pictures}
  await click(page,'again')
  assert.equal(await text(page,'saved'),'0 / 4')
  assert.equal(await text(page,'name'),species[0])
  await click(page,'log')
  assert.equal(await page.locator('#grid img').count(),0)
  assert.ok(await page.locator('#save').isDisabled())
  await click(page,'resume')
  await screenshot(page,'new-roll')
  await click(page,'shutter')
  assert.equal(await text(page,'saved'),'0 / 4')
  // Mix cases at the framing thresholds so ignoring either case fails the roll.
  for(const [i,keys] of ['Ww','DdDd','Aa','--'].entries()){
    if(i)await click(page,'next')
    await click(page,'sea')
    for(const key of keys)await page.keyboard.press(key)
    await page.locator('#state',{hasText:'Ready'}).waitFor()
    if(i===0){
      for(const key of 'Ss'){
        await page.keyboard.press(key)
        await page.locator('#state',{hasText:'Drag up'}).waitFor()
        await page.keyboard.press('w')
        await page.locator('#state',{hasText:'Ready'}).waitFor()
      }
    }
    await page.keyboard.press('Enter')
    assert.equal(await text(page,'saved'),(i+1)+' / 4')
  }
  assert.equal(await text(page,'title'),'Survey complete')
  await screenshot(page,'field-marks')
  await page.close()
}
async function embedded(viewport,id){
  const page=await load('Abyss-Survey.html',viewport)
  await screenshot(page,id+'-home')
  const enter=page.locator('#openSurvey')
  if(viewport===phone)await enter.tap()
  else await enter.click()
  const frame=page.frameLocator('iframe[title="Pelagic survey"]')
  await ready(frame)
  await click(frame,'pause')
  await click(frame,'prev')
  assert.equal(await text(frame,'name'),'Atlantic bluefin')
  await screenshot(page,id+'-survey')
  await click(frame,'port')
  await page.locator('dialog iframe').waitFor({state:'detached'})
  assert.equal(await page.evaluate(()=>document.activeElement.id),'openSurvey')
  await page.close()
}
try{
  await roll()
  await embedded(desktop,'desktop')
  await embedded(phone,'phone')
  assert.deepEqual(report.errors,[])
  report.passed=true
}catch(error){
  report.failure=error.stack.slice(0,2200)
  const page=browser.contexts().at(-1)?.pages().at(-1)
  if(page)await screenshot(page,'failed').catch(()=>{})
  throw error
}finally{
  writeFileSync(dir+'report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
