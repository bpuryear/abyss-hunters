// BUILD=dist/Abyss.html node tools/transit-restore.mjs whidbey blackswan bogue u175
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {navalRegister} from '../naval-register.js'

const ids=process.argv.slice(2)
assert.ok(ids.length,'Pass one or more transit model IDs')
const ships=ids.map(id=>{
  const ship=navalRegister.find(v=>v.model===id)
  assert.ok(ship,'Unknown model '+id)
  return ship
})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/Abyss.html'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  for(const ship of ships){
    const page=await browser.newPage({viewport:{width:1280,height:720},offline:true})
    page.setDefaultTimeout(90000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const act=id=>page.click('[data-act='+id+']:visible')
    await page.goto(url)
    await page.click('#newPatrol')
    await act('planner')
    await page.click('[data-mission=drill]')
    await page.selectOption('#transitHull','transit-'+ship.model)
    assert.equal(await page.textContent('#planFacts'),'Sable · '+ship.year)
    await act('launchPlan')
    await act('pause')
    await page.waitForSelector('[data-act=pause].active')
    const time=await page.innerText('#clock')
    await page.keyboard.press('Escape')
    if(await page.isVisible('[data-act=saveLoad]'))await act('saveLoad')
    await act('saveBattle')
    await page.getByText('Battle saved',{exact:true}).waitFor()
    await page.reload()
    if(await page.isVisible('#chooseSave'))await page.click('#chooseSave')
    await act('continueBattle')
    await page.waitForSelector('[data-act=pause].active')
    assert.equal(await page.innerText('#clock'),time)
    if(await page.isVisible('#map'))await page.keyboard.press('v')
    await page.waitForSelector('#sea:visible')
    await page.click('#stationsToggle')
    await page.getByText('Contacts',{exact:true}).last().click()
    const row=page.locator('#unitList [data-unit]').filter({hasText:/Transit/i})
    assert.equal(await row.count(),1)
    const label=await row.innerText()
    assert.ok(label.toLowerCase().includes(ship.name.toLowerCase()),label)
    await row.click()
    if(await page.isVisible('#patrolDesk'))await page.click('#deskClose')
    await page.locator('#watch').filter({hasText:'Length '}).waitFor({state:'attached'})
    const watch=await page.textContent('#watch')
    assert.ok(watch.includes('Length '+ship.length+' m'),watch)
    await page.close()
    assert.deepEqual(errors,[])
    console.log('Restored',ship.model,time,ship.name,ship.length+' m')
  }
}finally{await browser.close()}
