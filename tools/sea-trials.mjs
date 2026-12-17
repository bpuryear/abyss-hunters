import {chromium} from 'playwright-core'
import {mkdir,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {regions} from '../regions.js'
import {navalRegister,waveTwo} from '../naval-register.js'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const seed=process.env.SEED||'5'
const out=process.env.OUT||'results/sea-trials'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
 args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const viewport=process.env.DESKTOP==='1'?{width:1920,height:1080}:{width:1440,height:900}
  const scale=Number(process.env.SCALE||100)
  const page=await browser.newPage({viewport,offline:true,storageState:{cookies:[],origins:[
    {origin:'http://localhost',localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  page.setDefaultTimeout(90000)
  const errors=[]
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  page.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
  const url='http://localhost/Abyss.html'
  await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await page.clock.install({time:now})
  await page.goto(url)
  await page.clock.pauseAt(new Date(+now+20000))
  const click=text=>page.getByText(text,{exact:true}).last().click()
  const use=selector=>page.locator(selector+':visible').press('Enter')
  const press=key=>page.keyboard.press(key)
  await use('#newPatrol')
  await use('[data-act=planner]')
  await use('#areaMap')
  await use('[data-area="3"]')
  await use('#sailArea')
  assert.equal(await page.textContent('#planFacts'),'Sable · 1987')
  assert.match(await page.textContent('#areaMap'),/Mediterranean/)
  await use('[data-mission=drill]')
  assert.equal(await page.inputValue('#transitHull'),'')
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
  const options=page.locator('#transitHull optgroup option')
  assert.equal(await options.count(),navalRegister.length)
  for(const unit of navalRegister){
    await page.selectOption('#transitHull','transit-'+unit.model)
    if(['sloop','flower','essex','u27'].includes(unit.model)){
      await page.screenshot({path:out+'/'+unit.model+'-planner.png'})
    }
    const region=regions.find(r=>r.year===unit.year)
    assert.equal(await page.textContent('#planFacts'),'Sable · '+unit.year)
    assert.equal(await page.textContent('#areaMap'),region.name+' · Area chart')
    const label=unit.model==='sloop'?'Flower sloop · UK':unit.model==='flower'?'Flower corvette · Canada':
      [unit.name,unit.role,unit.nation].join(' · ')
    assert.equal(await page.locator('#transitHull option:checked').textContent(),label)
  }
  for(const selector of ['#transitHull','#areaMap','[data-act=launchPlan]']){
    const reachable=await page.locator(selector).evaluate(el=>{
      const b=el.getBoundingClientRect()
      return [b.left+5,b.right-5].every(x=>[b.top+5,b.bottom-5].every(y=>el.contains(document.elementFromPoint(x,y))))
    })
    assert.ok(reachable,selector)
  }
  assert.deepEqual(errors,[])
  console.log('Picker checked',navalRegister.length,viewport,scale)
  for(const ship of navalRegister){
    const id=ship.model
    if(process.argv.includes('--picker'))break
    if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue
    if(!await page.isVisible('#transitHull')){
      await use('#newPatrol')
      await use('[data-act=planner]')
      await use('[data-mission=drill]')
    }
    await page.selectOption('#transitHull','transit-'+id)
    assert.equal(await page.textContent('#planFacts'),'Sable · '+ship.year)
    const area=regions.find(r=>r.year===ship.year).name
    await use('#areaMap')
    assert.equal(await page.textContent('#areaSheet section p:first-of-type'),'Reference only · '+area+' departure')
    await use('#areaMap')
    await page.click('#advancedPlan')
    await page.fill('#encounterNumber',seed)
    await page.click('#advancedPlan')
    const shot=async tag=>{
     await page.mouse.move(2,2)
     await page.clock.fastForward(1200)
     await page.screenshot({path:out+'/'+id+'-'+tag+'.jpg',quality:process.env.PROOF?58:90})
    }
    if(id==='losangeles'||id==='gaa')await shot('setup')
    await page.click('[data-act=launchPlan]')
    await page.locator('[data-act=pause]:visible').click()
    await page.clock.fastForward(100)
    await use('#patrolTaskNow')
    await use('#patrolDesk [data-act=brief]')
    const lead=await page.innerText('#panel .briefLead')
    assert.ok(lead.startsWith('Sable · '+area+' · '+ship.year),lead)
    await press('Escape')
    if(await page.isVisible('#patrolDesk'))await press('Escape')
    await page.click('#stationsToggle')
    await click('Contacts')
    const row=page.locator('#unitList [data-unit]').filter({hasText:/Transit/i})
    assert.equal(await row.count(),1)
    assert.ok((await row.innerText()).toLowerCase().includes(ship.name.toLowerCase()))
    await row.click()
    if(await page.isVisible('#patrolDesk'))await page.click('#deskClose')
    await shot('start')
    console.log(id,await page.textContent('#watch'))
    assert.ok((await page.textContent('#watch')).includes('Length '+ship.length+' m'))
    await page.locator('[data-act=pause]:visible').click()
    await page.clock.fastForward(1000)
    await shot('moving')
    assert.doesNotMatch(await page.innerText('#clock'),/^00:00/)
    await page.locator('[data-act=pause]:visible').click()
    await page.keyboard.press('p')
    await page.selectOption('#orbit','beam')
    await shot('beam')
    await page.selectOption('#orbit','quarter')
    await shot('quarter')
    if(waveTwo.includes(ship)){
      assert.equal(await page.locator('#detailAngle').evaluate(o=>o.hidden),false)
      await page.selectOption('#orbit','detail')
      await shot('detail')
      await page.click('[data-act=keepPhoto]')
      await page.locator('[data-act=pause]:visible').click()
      await page.clock.fastForward(360)
      await page.locator('[data-act=pause]:visible').click()
      await page.keyboard.press('p')
      await page.selectOption('#orbit','detail')
      await shot('flutter')
      assert.notDeepEqual(await readFile(out+'/'+id+'-detail.jpg'),await readFile(out+'/'+id+'-flutter.jpg'))
    }
    await page.keyboard.press('Escape')
    await press('Home')
    await page.clock.fastForward(1200)
    assert.match(await page.textContent('#watch span'),/Sable/)
    await page.keyboard.press('v')
    await page.locator('#map:visible').waitFor()
    assert.deepEqual(errors,[])
    await page.keyboard.press('Escape')
    await use('[data-act=quit]')
    await use('[data-act=leaveBattle]')
    // Each consecutive drill shares this isolated test browser's save slot.
    if(await page.isVisible('[data-act=replaceBattle]'))await use('[data-act=replaceBattle]')
    await page.locator('#newPatrol:visible').waitFor()
    assert.deepEqual(errors,[])
  }
  await page.close()
}finally{await browser.close()}
